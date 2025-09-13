import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { RateLimiterMemory } from 'rate-limiter-flexible'
import { authOptions } from '@/lib/auth'
import { UserRole } from '@prisma/client'
import { prisma } from './db'

// Rate limiter configurations
const rateLimiters = {
  general: new RateLimiterMemory({
    points: 100, // Number of requests
    duration: 900, // Per 15 minutes
  }),
  auth: new RateLimiterMemory({
    points: 5, // Number of requests
    duration: 900, // Per 15 minutes
  }),
  payment: new RateLimiterMemory({
    points: 10, // Number of requests
    duration: 900, // Per 15 minutes
  }),
  sensitive: new RateLimiterMemory({
    points: 20, // Number of requests
    duration: 900, // Per 15 minutes
  })
}

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string
    email: string
    name: string
    role: UserRole
    verified: boolean
    institutionId?: string
    kycStatus: string
  }
}

// Rate limiting middleware
export async function withRateLimit(
  req: NextRequest,
  type: keyof typeof rateLimiters = 'general'
) {
  try {
    const ip = req.ip || req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const limiter = rateLimiters[type]
    
    await limiter.consume(ip)
    return null // No error
  } catch (error) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please try again later.' },
      { status: 429 }
    )
  }
}

// Authentication middleware
export async function withAuth(req: AuthenticatedRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Check if user is still active
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        verified: true,
        institutionId: true,
        kycStatus: true
      }
    })

    if (!user || user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Account is not active' },
        { status: 403 }
      )
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: user.verified,
      institutionId: user.institutionId,
      kycStatus: user.kycStatus
    }

    return null // No error
  } catch (error) {
    console.error('Authentication middleware error:', error)
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    )
  }
}

// Role-based authorization middleware
export function withRole(allowedRoles: UserRole[]) {
  return async function(req: AuthenticatedRequest) {
    if (!req.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    if (!allowedRoles.includes(req.user.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    return null // No error
  }
}

// KYC verification middleware
export function withKYC(req: AuthenticatedRequest) {
  if (!req.user) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    )
  }

  if (req.user.kycStatus !== 'APPROVED') {
    return NextResponse.json(
      { error: 'KYC verification required' },
      { status: 403 }
    )
  }

  return null // No error
}

// Institution verification middleware
export function withInstitution(req: AuthenticatedRequest) {
  if (!req.user) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    )
  }

  const institutionRequiredRoles: UserRole[] = ['COLLEGE_ADMIN', 'STUDENT', 'DEPARTMENT']
  
  if (institutionRequiredRoles.includes(req.user.role) && !req.user.institutionId) {
    return NextResponse.json(
      { error: 'Institution association required' },
      { status: 403 }
    )
  }

  return null // No error
}

// Security headers middleware
export function withSecurity(response: NextResponse) {
  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  
  // Add CORS headers for API routes
  response.headers.set('Access-Control-Allow-Origin', process.env.NEXTAUTH_URL || 'http://localhost:3000')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  
  return response
}

// Audit logging middleware
export async function withAuditLog(
  req: AuthenticatedRequest,
  action: string,
  entityType: string,
  entityId?: string,
  metadata?: any
) {
  if (!req.user) return

  try {
    await prisma.auditLog.create({
      data: {
        action: action as any,
        entityType,
        entityId: entityId || '',
        userId: req.user.id,
        ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
        userAgent: req.headers.get('user-agent') || '',
        metadata: metadata || {}
      }
    })
  } catch (error) {
    console.error('Audit logging failed:', error)
    // Don't fail the request if audit logging fails
  }
}

// Combine multiple middlewares
export function withMiddlewares(...middlewares: Array<(req: any) => Promise<NextResponse | null>>) {
  return async function(req: AuthenticatedRequest) {
    for (const middleware of middlewares) {
      const result = await middleware(req)
      if (result) return result // Return error response if middleware fails
    }
    return null // All middlewares passed
  }
}

// Input validation middleware
export function withValidation(schema: any) {
  return async function(req: NextRequest) {
    try {
      const body = await req.json()
      const { error, value } = schema.validate(body, { abortEarly: false })
      
      if (error) {
        const errors = error.details.map((detail: any) => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
        
        return NextResponse.json(
          { error: 'Validation failed', errors },
          { status: 400 }
        )
      }
      
      // Attach validated data to request
      ;(req as any).validatedData = value
      return null
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }
  }
}

// Error handling wrapper
export function withErrorHandling(handler: (req: any) => Promise<NextResponse>) {
  return async function(req: AuthenticatedRequest) {
    try {
      return await handler(req)
    } catch (error) {
      console.error('API error:', error)
      
      // Log error for monitoring
      if (req.user) {
        await withAuditLog(req, 'ERROR', 'API', '', { 
          error: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined
        })
      }
      
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

// Method validation middleware
export function withMethods(allowedMethods: string[]) {
  return function(req: NextRequest) {
    if (!allowedMethods.includes(req.method)) {
      return NextResponse.json(
        { error: `Method ${req.method} not allowed` },
        { status: 405 }
      )
    }
    return null
  }
}

// Utility function to create API handler with common middlewares
export function createApiHandler(config: {
  methods: string[]
  auth?: boolean
  roles?: UserRole[]
  rateLimit?: keyof typeof rateLimiters
  validation?: any
  requireKYC?: boolean
  requireInstitution?: boolean
}) {
  return function(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
    return withErrorHandling(async (req: AuthenticatedRequest) => {
      // Check methods
      const methodCheck = withMethods(config.methods)(req)
      if (methodCheck) return methodCheck

      // Rate limiting
      if (config.rateLimit) {
        const rateLimitCheck = await withRateLimit(req, config.rateLimit)
        if (rateLimitCheck) return rateLimitCheck
      }

      // Authentication
      if (config.auth) {
        const authCheck = await withAuth(req)
        if (authCheck) return authCheck
      }

      // Role authorization
      if (config.roles && config.auth) {
        const roleCheck = await withRole(config.roles)(req)
        if (roleCheck) return roleCheck
      }

      // KYC verification
      if (config.requireKYC && config.auth) {
        const kycCheck = withKYC(req)
        if (kycCheck) return kycCheck
      }

      // Institution verification
      if (config.requireInstitution && config.auth) {
        const institutionCheck = withInstitution(req)
        if (institutionCheck) return institutionCheck
      }

      // Input validation
      if (config.validation) {
        const validationCheck = await withValidation(config.validation)(req)
        if (validationCheck) return validationCheck
      }

      // Call the actual handler
      const response = await handler(req)
      
      // Add security headers
      return withSecurity(response)
    })
  }
}