import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { donationSchema } from '@/lib/validations'
import { createApiHandler, AuthenticatedRequest, withAuditLog } from '@/lib/middleware'
import { encryptPaymentDetails, generateTransactionRef } from '@/lib/encryption'
import { Decimal } from '@prisma/client/runtime/library'

// GET /api/donations - List donations with filters
export const GET = createApiHandler({
  methods: ['GET'],
  auth: true,
  rateLimit: 'general'
})(async (req: AuthenticatedRequest) => {
  const { searchParams } = new URL(req.url!)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  const institutionId = searchParams.get('institutionId')
  const fundId = searchParams.get('fundId')
  const status = searchParams.get('status')
  const donorId = searchParams.get('donorId')

  const skip = (page - 1) * limit

  // Build where clause based on user role and filters
  let where: any = {}

  // Role-based filtering
  if (req.user!.role === 'DONOR') {
    where.donorId = req.user!.id
  } else if (req.user!.role === 'COLLEGE_ADMIN' && req.user!.institutionId) {
    where.institutionId = req.user!.institutionId
  }

  // Additional filters
  if (institutionId && ['SUPER_ADMIN', 'AUDITOR'].includes(req.user!.role)) {
    where.institutionId = institutionId
  }
  if (fundId) where.fundId = fundId
  if (status) where.status = status
  if (donorId && ['SUPER_ADMIN', 'AUDITOR'].includes(req.user!.role)) {
    where.donorId = donorId
  }

  try {
    const [donations, total] = await Promise.all([
      prisma.donation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          donor: {
            select: {
              id: true,
              name: true,
              email: true,
              verified: true
            }
          },
          institution: {
            select: {
              id: true,
              name: true,
              code: true,
              type: true
            }
          },
          fund: {
            select: {
              id: true,
              name: true,
              purpose: true,
              targetAmount: true,
              raisedAmount: true
            }
          },
          transactions: {
            select: {
              id: true,
              status: true,
              processedAt: true
            }
          }
        }
      }),
      prisma.donation.count({ where })
    ])

    // Filter sensitive information based on user role and anonymous donations
    const sanitizedDonations = donations.map(donation => {
      const isOwner = req.user!.id === donation.donorId
      const canViewSensitive = ['SUPER_ADMIN', 'AUDITOR'].includes(req.user!.role)
      const isAnonymous = donation.anonymous && !isOwner && !canViewSensitive

      return {
        ...donation,
        donor: isAnonymous ? {
          id: 'anonymous',
          name: 'Anonymous Donor',
          email: null,
          verified: true
        } : donation.donor,
        paymentDetails: isOwner || canViewSensitive ? donation.paymentDetails : null
      }
    })

    await withAuditLog(req, 'READ', 'Donation', '', { filters: where, count: total })

    return NextResponse.json({
      success: true,
      data: sanitizedDonations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Error fetching donations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch donations' },
      { status: 500 }
    )
  }
})

// POST /api/donations - Create new donation
export const POST = createApiHandler({
  methods: ['POST'],
  auth: true,
  roles: ['DONOR'],
  rateLimit: 'payment',
  validation: donationSchema,
  requireKYC: false // Allow donations without KYC, but may have limits
})(async (req: AuthenticatedRequest) => {
  const donationData = (req as any).validatedData

  try {
    // Verify institution exists and is active
    const institution = await prisma.institution.findUnique({
      where: { id: donationData.institutionId }
    })

    if (!institution || institution.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Institution not found or inactive' },
        { status: 400 }
      )
    }

    // Verify fund if specified
    let fund = null
    if (donationData.fundId) {
      fund = await prisma.fund.findUnique({
        where: { id: donationData.fundId }
      })

      if (!fund || fund.status !== 'ACTIVE') {
        return NextResponse.json(
          { error: 'Fund not found or inactive' },
          { status: 400 }
        )
      }

      if (fund.institutionId !== donationData.institutionId) {
        return NextResponse.json(
          { error: 'Fund does not belong to the specified institution' },
          { status: 400 }
        )
      }
    }

    // Check donation limits for unverified users
    if (req.user!.kycStatus !== 'APPROVED') {
      const amount = new Decimal(donationData.amount)
      if (amount.gt(50000)) { // ₹50,000 limit for non-KYC users
        return NextResponse.json(
          { error: 'KYC verification required for donations above ₹50,000' },
          { status: 403 }
        )
      }

      // Check monthly limit
      const currentMonth = new Date()
      currentMonth.setDate(1)
      currentMonth.setHours(0, 0, 0, 0)

      const monthlyTotal = await prisma.donation.aggregate({
        where: {
          donorId: req.user!.id,
          createdAt: {
            gte: currentMonth
          },
          status: {
            in: ['COMPLETED', 'PROCESSING']
          }
        },
        _sum: {
          amount: true
        }
      })

      const monthlyAmount = monthlyTotal._sum.amount || new Decimal(0)
      if (monthlyAmount.plus(amount).gt(200000)) { // ₹2,00,000 monthly limit
        return NextResponse.json(
          { error: 'Monthly donation limit of ₹2,00,000 exceeded for non-KYC users' },
          { status: 403 }
        )
      }
    }

    // Encrypt payment details
    const encryptedPaymentDetails = donationData.paymentDetails 
      ? encryptPaymentDetails(donationData.paymentDetails)
      : {}

    // Generate receipt number
    const receiptNumber = `RCP${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // Create donation
    const donation = await prisma.donation.create({
      data: {
        amount: new Decimal(donationData.amount),
        currency: 'INR',
        paymentMethod: donationData.paymentMethod,
        paymentDetails: encryptedPaymentDetails,
        status: 'PENDING',
        message: donationData.message,
        anonymous: donationData.anonymous || false,
        taxBenefit: donationData.taxBenefit !== false,
        receiptNumber,
        donorId: req.user!.id,
        institutionId: donationData.institutionId,
        fundId: donationData.fundId,
        donatedAt: new Date()
      },
      include: {
        institution: {
          select: {
            name: true,
            code: true
          }
        },
        fund: {
          select: {
            name: true,
            purpose: true
          }
        }
      }
    })

    // Create initial transaction record
    const transactionRef = generateTransactionRef()
    const transaction = await prisma.transaction.create({
      data: {
        type: 'DONATION',
        amount: donation.amount,
        currency: 'INR',
        status: 'PENDING',
        description: `Donation to ${institution.name}${fund ? ` - ${fund.name}` : ''}`,
        category: 'ACADEMIC',
        reference: transactionRef,
        userId: req.user!.id,
        institutionId: donation.institutionId,
        fundId: donation.fundId,
        donationId: donation.id
      }
    })

    // Create audit log
    await withAuditLog(req, 'CREATE', 'Donation', donation.id, {
      amount: donation.amount,
      institutionId: donation.institutionId,
      fundId: donation.fundId,
      anonymous: donation.anonymous
    })

    // TODO: Process payment with payment gateway
    // await processPayment(donation, transaction)

    // Create notification for institution
    if (!donation.anonymous) {
      await prisma.notification.create({
        data: {
          title: 'New Donation Received',
          message: `You have received a donation of ₹${donation.amount} from ${req.user!.name}`,
          type: 'DONATION_RECEIVED',
          userId: req.user!.id, // This should be institution admin's user ID
          data: {
            donationId: donation.id,
            amount: donation.amount,
            institutionId: donation.institutionId
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Donation created successfully',
      data: {
        id: donation.id,
        amount: donation.amount,
        receiptNumber: donation.receiptNumber,
        status: donation.status,
        transactionRef,
        institution: donation.institution,
        fund: donation.fund,
        createdAt: donation.createdAt
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating donation:', error)
    return NextResponse.json(
      { error: 'Failed to create donation' },
      { status: 500 }
    )
  }
})