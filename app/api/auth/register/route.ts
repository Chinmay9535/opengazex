import { NextRequest, NextResponse } from 'next/server'
import { hash } from 'bcryptjs'
import { prisma } from '@/lib/db'
import { userRegistrationSchema, validateSchema } from '@/lib/validations'
import { withRateLimit, withSecurity } from '@/lib/middleware'
import { generateRandomString } from '@/lib/encryption'

export async function POST(req: NextRequest) {
  try {
    // Rate limiting for registration
    const rateLimitResponse = await withRateLimit(req, 'auth')
    if (rateLimitResponse) return rateLimitResponse

    // Parse and validate request body
    const body = await req.json()
    const validation = validateSchema(userRegistrationSchema, body)
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', errors: validation.errors },
        { status: 400 }
      )
    }

    const { email, password, name, role, phone, institutionCode } = validation.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Validate institution code if provided
    let institutionId: string | undefined
    if (institutionCode) {
      const institution = await prisma.institution.findUnique({
        where: { code: institutionCode }
      })

      if (!institution) {
        return NextResponse.json(
          { error: 'Invalid institution code' },
          { status: 400 }
        )
      }

      if (institution.status !== 'ACTIVE') {
        return NextResponse.json(
          { error: 'Institution is not active' },
          { status: 400 }
        )
      }

      institutionId = institution.id
    }

    // Hash password
    const hashedPassword = await hash(password, 12)

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
        phone,
        institutionId,
        verified: false,
        status: 'ACTIVE'
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        verified: true,
        institutionId: true,
        kycStatus: true,
        createdAt: true
      }
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entityType: 'User',
        entityId: user.id,
        userId: user.id,
        newValues: {
          email: user.email,
          name: user.name,
          role: user.role
        },
        ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
        userAgent: req.headers.get('user-agent') || ''
      }
    })

    // TODO: Send verification email
    // await sendVerificationEmail(user.email, verificationToken)

    const response = NextResponse.json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        verified: user.verified,
        kycStatus: user.kycStatus
      }
    }, { status: 201 })

    return withSecurity(response)

  } catch (error) {
    console.error('Registration error:', error)
    
    const response = NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    )
    
    return withSecurity(response)
  }
}

export async function OPTIONS() {
  const response = new NextResponse(null, { status: 200 })
  return withSecurity(response)
}