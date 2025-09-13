import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/db';
import { createRazorpayOrder, rupeesToPaise } from '@/lib/razorpay';
import { withRateLimit, withSecurity } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResponse = await withRateLimit(req, 'payment');
    if (rateLimitResponse) return rateLimitResponse;

    // Authentication check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { 
      campaignId, 
      amount, 
      message, 
      paymentMethod = 'upi' 
    } = body;

    // Validate required fields
    if (!campaignId || !amount) {
      return NextResponse.json(
        { error: 'Campaign ID and amount are required' },
        { status: 400 }
      );
    }

    // Validate amount
    if (amount < 100 || amount > 10000000) {
      return NextResponse.json(
        { error: 'Amount must be between ₹100 and ₹1,00,00,000' },
        { status: 400 }
      );
    }

    // Verify campaign exists and is active
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        status: 'ACTIVE',
        endDate: {
          gt: new Date(),
        },
      },
      include: {
        institution: true,
      },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: 'Campaign not found or inactive' },
        { status: 404 }
      );
    }

    // Generate unique receipt number
    const receiptNumber = `OGZX_${campaign.institution.code}_${Date.now()}`;
    
    // Convert amount to paise for Razorpay
    const amountInPaise = rupeesToPaise(amount);
    
    // Create Razorpay order
    const orderResult = await createRazorpayOrder({
      amount: amountInPaise,
      currency: 'INR',
      receipt: receiptNumber,
      notes: {
        campaignId: campaign.id,
        donorId: session.user.id,
        institutionId: campaign.institutionId,
        message: message || '',
      },
    });

    if (!orderResult.success) {
      return NextResponse.json(
        { error: 'Failed to create payment order' },
        { status: 500 }
      );
    }

    // Create donation record in database
    const donation = await prisma.donation.create({
      data: {
        amount: amount,
        currency: 'INR',
        paymentMethod: paymentMethod.toUpperCase(),
        status: 'PENDING',
        message: message || null,
        receiptNumber,
        donorId: session.user.id,
        institutionId: campaign.institutionId,
        fundId: campaign.fundId,
        campaignId: campaign.id,
        paymentDetails: {
          razorpayOrderId: orderResult.order.id,
          razorpayOrderStatus: orderResult.order.status,
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entityType: 'Donation',
        entityId: donation.id,
        userId: session.user.id,
        newValues: {
          amount: amount,
          campaignId: campaign.id,
          status: 'PENDING',
        },
        ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
        userAgent: req.headers.get('user-agent') || '',
      },
    });

    // Return payment details for frontend
    const response = NextResponse.json({
      success: true,
      paymentOrder: {
        orderId: orderResult.order.id,
        amount: orderResult.order.amount,
        currency: orderResult.order.currency,
        receipt: orderResult.order.receipt,
        status: orderResult.order.status,
      },
      donationId: donation.id,
      campaign: {
        id: campaign.id,
        title: campaign.title,
        institution: campaign.institution.name,
      },
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Payment initiation error:', error);
    
    const response = NextResponse.json(
      { error: 'Payment initiation failed' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}