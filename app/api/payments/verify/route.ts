import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/db';
import { verifyRazorpaySignature, getPaymentDetails } from '@/lib/razorpay';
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
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      donationId 
    } = body;

    // Validate required fields
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !donationId) {
      return NextResponse.json(
        { error: 'Missing required payment verification data' },
        { status: 400 }
      );
    }

    // Find the donation record
    const donation = await prisma.donation.findFirst({
      where: {
        id: donationId,
        donorId: session.user.id,
        status: 'PENDING',
      },
      include: {
        campaign: {
          include: {
            institution: true,
          },
        },
      },
    });

    if (!donation) {
      return NextResponse.json(
        { error: 'Donation record not found' },
        { status: 404 }
      );
    }

    // Verify the payment signature
    const isSignatureValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isSignatureValid) {
      // Update donation status to failed
      await prisma.donation.update({
        where: { id: donationId },
        data: {
          status: 'FAILED',
          paymentDetails: {
            ...donation.paymentDetails as any,
            razorpayPaymentId,
            failureReason: 'Invalid signature',
            verifiedAt: new Date(),
          },
        },
      });

      return NextResponse.json(
        { error: 'Payment verification failed' },
        { status: 400 }
      );
    }

    // Get payment details from Razorpay
    const paymentResult = await getPaymentDetails(razorpayPaymentId);
    
    if (!paymentResult.success) {
      await prisma.donation.update({
        where: { id: donationId },
        data: {
          status: 'FAILED',
          paymentDetails: {
            ...donation.paymentDetails as any,
            razorpayPaymentId,
            failureReason: 'Payment details unavailable',
            verifiedAt: new Date(),
          },
        },
      });

      return NextResponse.json(
        { error: 'Failed to verify payment details' },
        { status: 500 }
      );
    }

    const payment = paymentResult.payment;

    // Update donation record with payment success
    const updatedDonation = await prisma.donation.update({
      where: { id: donationId },
      data: {
        status: 'COMPLETED',
        transactionId: razorpayPaymentId,
        processedAt: new Date(),
        paymentDetails: {
          ...donation.paymentDetails as any,
          razorpayPaymentId,
          razorpaySignature,
          paymentStatus: payment.status,
          paymentMethod: payment.method,
          bankTransactionId: payment.acquirer_data?.bank_transaction_id,
          verifiedAt: new Date(),
        },
      },
    });

    // Update campaign raised amount
    if (donation.campaignId) {
      await prisma.campaign.update({
        where: { id: donation.campaignId },
        data: {
          raisedAmount: {
            increment: donation.amount,
          },
        },
      });
    }

    // Update fund raised amount if associated with a fund
    if (donation.fundId) {
      await prisma.fund.update({
        where: { id: donation.fundId },
        data: {
          raisedAmount: {
            increment: donation.amount,
          },
          remainingAmount: {
            decrement: donation.amount,
          },
        },
      });
    }

    // Create transaction record
    await prisma.transaction.create({
      data: {
        type: 'DONATION',
        amount: donation.amount,
        currency: donation.currency,
        status: 'COMPLETED',
        description: `Donation for ${donation.campaign?.title || 'General Fund'}`,
        category: 'ACADEMIC',
        reference: razorpayPaymentId,
        bankTransactionId: payment.acquirer_data?.bank_transaction_id,
        approvalStatus: 'APPROVED',
        processedAt: new Date(),
        userId: session.user.id,
        institutionId: donation.institutionId,
        fundId: donation.fundId,
        donationId: donation.id,
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entityType: 'Donation',
        entityId: donation.id,
        userId: session.user.id,
        oldValues: {
          status: 'PENDING',
        },
        newValues: {
          status: 'COMPLETED',
          transactionId: razorpayPaymentId,
          processedAt: new Date(),
        },
        ipAddress: req.ip || req.headers.get('x-forwarded-for') || 'unknown',
        userAgent: req.headers.get('user-agent') || '',
      },
    });

    // Create notification for donor
    await prisma.notification.create({
      data: {
        title: 'Donation Successful',
        message: `Your donation of ₹${donation.amount} for "${donation.campaign?.title}" has been processed successfully.`,
        type: 'DONATION_RECEIVED',
        priority: 'HIGH',
        userId: session.user.id,
        data: {
          donationId: donation.id,
          campaignId: donation.campaignId,
          amount: donation.amount,
          transactionId: razorpayPaymentId,
        },
      },
    });

    // Send confirmation email
    try {
      const { sendDonationConfirmation } = await import('@/lib/email');
      await sendDonationConfirmation(session.user.email!, {
        donorName: session.user.name!,
        amount: updatedDonation.amount,
        currency: updatedDonation.currency,
        transactionId: updatedDonation.transactionId!,
        receiptNumber: updatedDonation.receiptNumber!,
        institutionName: donation.campaign?.institution.name || 'Institution',
        campaignTitle: donation.campaign?.title,
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the payment verification due to email issues
    }

    const response = NextResponse.json({
      success: true,
      donation: {
        id: updatedDonation.id,
        amount: updatedDonation.amount,
        status: updatedDonation.status,
        transactionId: updatedDonation.transactionId,
        receiptNumber: updatedDonation.receiptNumber,
        processedAt: updatedDonation.processedAt,
      },
      campaign: donation.campaign ? {
        id: donation.campaign.id,
        title: donation.campaign.title,
        institution: donation.campaign.institution.name,
        newRaisedAmount: donation.campaign.raisedAmount + donation.amount,
      } : null,
      message: 'Payment verified and donation processed successfully',
    });

    return withSecurity(response);
  } catch (error) {
    console.error('Payment verification error:', error);
    
    const response = NextResponse.json(
      { error: 'Payment verification failed' },
      { status: 500 }
    );
    
    return withSecurity(response);
  }
}