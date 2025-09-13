import { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { prisma } from './db'
import { compare } from 'bcryptjs'
import { UserRole } from '@prisma/client'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: UserRole
      verified: boolean
      institutionId?: string
      kycStatus: string
    }
  }

  interface User {
    id: string
    email: string
    name: string
    role: UserRole
    verified: boolean
    institutionId?: string
    kycStatus: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: UserRole
    verified: boolean
    institutionId?: string
    kycStatus: string
  }
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        role: { label: 'Role', type: 'text' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required')
        }

        // Find user in database
        const user = await prisma.user.findUnique({
          where: { 
            email: credentials.email 
          },
          include: {
            institution: true
          }
        })

        if (!user) {
          throw new Error('Invalid credentials')
        }

        // Check if user is active
        if (user.status !== 'ACTIVE') {
          throw new Error('Account is not active')
        }

        // Verify password
        const isValid = await compare(credentials.password, user.password)
        if (!isValid) {
          throw new Error('Invalid credentials')
        }

        // Update last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() }
        })

        // Create audit log for login
        await prisma.auditLog.create({
          data: {
            action: 'LOGIN',
            entityType: 'User',
            entityId: user.id,
            userId: user.id,
            metadata: {
              email: user.email,
              role: user.role
            }
          }
        })

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          verified: user.verified,
          institutionId: user.institutionId,
          kycStatus: user.kycStatus
        }
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      async profile(profile) {
        // Auto-assign DONOR role for Google sign-up, can be changed later
        const existingUser = await prisma.user.findUnique({
          where: { email: profile.email }
        })

        if (existingUser) {
          return {
            id: existingUser.id,
            email: existingUser.email,
            name: existingUser.name,
            role: existingUser.role,
            verified: existingUser.verified,
            institutionId: existingUser.institutionId,
            kycStatus: existingUser.kycStatus
          }
        }

        // Create new user with Google profile
        const newUser = await prisma.user.create({
          data: {
            email: profile.email,
            name: profile.name || '',
            password: '', // No password for OAuth users
            role: 'DONOR', // Default role
            verified: profile.email_verified || false
          }
        })

        return {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
          verified: newUser.verified,
          institutionId: newUser.institutionId,
          kycStatus: newUser.kycStatus
        }
      }
    })
  ],
  pages: {
    signIn: '/login',
    signUp: '/register',
    error: '/auth/error'
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial sign in
      if (user) {
        token.id = user.id
        token.role = user.role
        token.verified = user.verified
        token.institutionId = user.institutionId
        token.kycStatus = user.kycStatus
      }

      // Handle session updates
      if (trigger === 'update' && session) {
        token.role = session.role || token.role
        token.verified = session.verified ?? token.verified
        token.kycStatus = session.kycStatus || token.kycStatus
      }

      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id
        session.user.role = token.role
        session.user.verified = token.verified
        session.user.institutionId = token.institutionId
        session.user.kycStatus = token.kycStatus
      }

      return session
    },
    async redirect({ url, baseUrl }) {
      // Handle role-based redirects after login
      if (url.startsWith('/')) return `${baseUrl}${url}`
      else if (new URL(url).origin === baseUrl) return url
      return baseUrl
    }
  },
  events: {
    async signIn({ user, account, profile }) {
      // Log successful sign-in
      if (user.id) {
        await prisma.auditLog.create({
          data: {
            action: 'LOGIN',
            entityType: 'User',
            entityId: user.id,
            userId: user.id,
            metadata: {
              provider: account?.provider,
              method: account?.type
            }
          }
        })
      }
    },
    async signOut({ token }) {
      // Log sign-out
      if (token?.id) {
        await prisma.auditLog.create({
          data: {
            action: 'LOGOUT',
            entityType: 'User',
            entityId: token.id as string,
            userId: token.id as string
          }
        })
      }
    }
  },
  debug: process.env.NODE_ENV === 'development'
}