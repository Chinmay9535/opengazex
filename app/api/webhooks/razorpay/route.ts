import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/db';

const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET!;

function verifyWebhookSignature(body: string, signature: string): boolean {
  if (!WEBHOOK_SECRET) {
    console.error('Razorpay webhook secret not configured');
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(body, 'utf8')
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature, 'utf8'),
    Buffer.from(expectedSignature, 'utf8')
  );
}

async function handlePaymentCaptured(payment: any) {
  try {
    const orderId = payment.order_id;
    const paymentId = payment.id;
    const amount = payment.amount; // Amount in paise

    // Find donation by order ID
    const donation = await prisma.donation.findFirst({
      where: {
        paymentOrderId: orderId,
        status: { in: ['PENDING', 'PROCESSING'] },
      },
      include: {
        campaign: true,
      },
    });

    if (!donation) {
      console.warn(`No donation found for order ID: ${orderId}`);
      return;
    }

    // Update donation status
    await prisma.donation.update({
      where: { id: donation.id },
      data: {
        status: 'COMPLETED',
        transactionId: paymentId,
        processedAt: new Date(),
        paymentDetails: {
          ...donation.paymentDetails as any,
          razorpayPaymentId: paymentId,
          paymentStatus: payment.status,
          capturedAt: new Date(payment.created_at * 1000),
          webhookProcessedAt: new Date(),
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

    // Update fund raised amount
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
        reference: paymentId,
        bankTransactionId: payment.acquirer_data?.bank_transaction_id,
        approvalStatus: 'APPROVED',
        processedAt: new Date(),
        userId: donation.donorId,
        institutionId: donation.institutionId,
        fundId: donation.fundId,
        donationId: donation.id,
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        title: 'Payment Captured',
        message: `Your donation of ₹${donation.amount} has been captured successfully.`,
        type: 'DONATION_RECEIVED',
        priority: 'HIGH',
        userId: donation.donorId,
        data: {
          donationId: donation.id,
          campaignId: donation.campaignId,
          amount: donation.amount,
          paymentId,
        },
      },
    });

    console.log(`Payment captured successfully for donation ${donation.id}`);
  } catch (error) {
    console.error('Error handling payment captured:', error);
  }
}

async function handlePaymentFailed(payment: any) {
  try {
    const orderId = payment.order_id;
    const paymentId = payment.id;

    // Find donation by order ID
    const donation = await prisma.donation.findFirst({
      where: {
        paymentOrderId: orderId,
        status: { in: ['PENDING', 'PROCESSING'] },
      },
    });

    if (!donation) {
      console.warn(`No donation found for order ID: ${orderId}`);
      return;
    }

    // Update donation status to failed
    await prisma.donation.update({
      where: { id: donation.id },
      data: {
        status: 'FAILED',
        paymentDetails: {
          ...donation.paymentDetails as any,
          razorpayPaymentId: paymentId,
          paymentStatus: payment.status,
          errorCode: payment.error_code,
          errorDescription: payment.error_description,
          failedAt: new Date(payment.created_at * 1000),
          webhookProcessedAt: new Date(),
        },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        title: 'Payment Failed',
        message: `Your donation payment has failed. Please try again.`,
        type: 'PAYMENT_FAILED',
        priority: 'HIGH',
        userId: donation.donorId,
        data: {
          donationId: donation.id,
          campaignId: donation.campaignId,
          amount: donation.amount,
          paymentId,
          errorCode: payment.error_code,
          errorDescription: payment.error_description,
        },
      },
    });

    console.log(`Payment failed for donation ${donation.id}: ${payment.error_description}`);
  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
}

async function handleRefundProcessed(refund: any) {
  try {
    const paymentId = refund.payment_id;
    const refundAmount = refund.amount; // Amount in paise

    // Find donation by payment ID
    const donation = await prisma.donation.findFirst({
      where: {
        transactionId: paymentId,
        status: 'COMPLETED',
      },
      include: {
        campaign: true,
      },
    });

    if (!donation) {
      console.warn(`No donation found for payment ID: ${paymentId}`);
      return;
    }

    // Create refund record
    const refundRecord = await prisma.refund.create({
      data: {
        amount: refundAmount / 100, // Convert from paise to rupees
        currency: 'INR',
        reason: refund.notes?.reason || 'Refund processed',
        status: 'COMPLETED',
        refundId: refund.id,
        processedAt: new Date(),
        donationId: donation.id,
        userId: donation.donorId,
        institutionId: donation.institutionId,
      },
    });

    // Update donation status
    await prisma.donation.update({
      where: { id: donation.id },
      data: {
        status: 'REFUNDED',
        refundedAt: new Date(),
      },
    });

    // Adjust campaign raised amount
    if (donation.campaignId) {
      await prisma.campaign.update({
        where: { id: donation.campaignId },
        data: {
          raisedAmount: {
            decrement: refundAmount / 100,
          },
        },
      });
    }

    // Adjust fund raised amount
    if (donation.fundId) {
      await prisma.fund.update({
        where: { id: donation.fundId },
        data: {
          raisedAmount: {
            decrement: refundAmount / 100,
          },
          remainingAmount: {
            increment: refundAmount / 100,
          },
        },
      });
    }

    // Create transaction record for refund
    await prisma.transaction.create({
      data: {
        type: 'REFUND',
        amount: -(refundAmount / 100), // Negative amount for refund
        currency: 'INR',
        status: 'COMPLETED',
        description: `Refund for donation to ${donation.campaign?.title || 'General Fund'}`,
        category: 'ACADEMIC',
        reference: refund.id,
        approvalStatus: 'APPROVED',
        processedAt: new Date(),
        userId: donation.donorId,
        institutionId: donation.institutionId,
        fundId: donation.fundId,
        donationId: donation.id,
        refundId: refundRecord.id,
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        title: 'Refund Processed',
        message: `Your refund of ₹${refundAmount / 100} has been processed successfully.`,
        type: 'REFUND_PROCESSED',
        priority: 'HIGH',
        userId: donation.donorId,
        data: {
          donationId: donation.id,
          refundId: refundRecord.id,
          amount: refundAmount / 100,
          refundRazorpayId: refund.id,
        },
      },
    });

    console.log(`Refund processed successfully for donation ${donation.id}`);
  } catch (error) {
    console.error('Error handling refund processed:', error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing signature header' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    if (!verifyWebhookSignature(body, signature)) {
      console.error('Invalid webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    const payload = JSON.parse(body);
    const { event, payload: eventPayload } = payload;

    console.log(`Received Razorpay webhook: ${event}`);

    // Handle different event types
    switch (event) {
      case 'payment.captured':
        await handlePaymentCaptured(eventPayload.payment.entity);
        break;

      case 'payment.failed':
        await handlePaymentFailed(eventPayload.payment.entity);
        break;

      case 'refund.processed':
        await handleRefundProcessed(eventPayload.refund.entity);
        break;

      case 'order.paid':
        // Additional handling if needed
        console.log('Order paid event received');
        break;

      default:
        console.log(`Unhandled event type: ${event}`);
        break;
    }

    // Log webhook event
    await prisma.webhookLog.create({
      data: {
        event,
        source: 'RAZORPAY',
        payload: eventPayload,
        processedAt: new Date(),
        status: 'SUCCESS',
      },
    });

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Webhook processing error:', error);

    // Log failed webhook
    try {
      await prisma.webhookLog.create({
        data: {
          event: 'unknown',
          source: 'RAZORPAY',
          payload: {},
          processedAt: new Date(),
          status: 'FAILED',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    } catch (logError) {
      console.error('Failed to log webhook error:', logError);
    }

    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}