import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { createApiHandler } from '@/lib/middleware'

// GET /api/institutions - List active institutions for donations
export const GET = createApiHandler({
  methods: ['GET'],
  auth: false, // Public endpoint for donation form
  rateLimit: 'general'
})(async (req) => {
  try {
    const institutions = await prisma.institution.findMany({
      where: {
        status: 'ACTIVE'
      },
      select: {
        id: true,
        name: true,
        code: true,
        type: true,
        address: true,
        contactInfo: true,
        establishedYear: true,
        createdAt: true,
        funds: {
          where: {
            status: 'ACTIVE'
          },
          select: {
            id: true,
            name: true,
            purpose: true,
            targetAmount: true,
            raisedAmount: true,
            description: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      data: institutions,
      count: institutions.length
    })

  } catch (error) {
    console.error('Error fetching institutions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch institutions' },
      { status: 500 }
    )
  }
})