import crypto from 'crypto'
import { prisma } from '@/lib/db'
import { encrypt, decrypt, generateTransactionRef } from '@/lib/encryption'

interface UPIPaymentRequest {
  amount: number
  currency: string
  merchantTransactionId: string
  merchantUserId: string
  redirectUrl: string
  redirectMode: 'POST' | 'REDIRECT'
  callbackUrl: string
  mobileNumber?: string
  deviceContext: {
    deviceOS: string
  }
  paymentInstrument: {
    type: 'PAY_PAGE' | 'UPI_COLLECT' | 'UPI_INTENT'
    upiId?: string
  }
}

interface UPIPaymentResponse {
  success: boolean
  code: string
  message: string
  data?: {
    merchantId: string
    merchantTransactionId: string
    transactionId: string
    amount: number
    state: 'PENDING' | 'COMPLETED' | 'FAILED'
    responseCode: string
    paymentInstrument?: {
      type: string
      upi?: {
        vpa: string
      }
    }
    instrumentResponse?: {
      redirectInfo?: {
        url: string
        method: string
      }
    }
  }
}

interface UPIStatusResponse {
  success: boolean
  code: string
  message: string
  data?: {
    merchantId: string
    merchantTransactionId: string
    transactionId: string
    amount: number
    state: 'PENDING' | 'COMPLETED' | 'FAILED'
    responseCode: string
    paymentInstrument?: {
      type: string
      upi?: {
        vpa: string
      }
    }
  }
}

class UPIPaymentService {
  private baseUrl: string
  private merchantId: string
  private saltKey: string
  private saltIndex: number

  constructor() {
    this.baseUrl = process.env.UPI_SANDBOX_MODE === 'true' 
      ? 'https://api-preprod.phonepe.com/apis/hermes'
      : 'https://api.phonepe.com/apis/hermes'
    this.merchantId = process.env.UPI_MERCHANT_ID || ''
    this.saltKey = process.env.UPI_MERCHANT_KEY || ''
    this.saltIndex = 1 // Usually provided by payment gateway
  }

  // Generate checksum for API authentication
  private generateChecksum(payload: string, endpoint: string): string {
    const stringToHash = payload + endpoint + this.saltKey
    return crypto.createHash('sha256').update(stringToHash).digest('hex') + '###' + this.saltIndex
  }

  // Verify callback checksum
  private verifyChecksum(receivedChecksum: string, payload: string): boolean {
    const calculatedChecksum = crypto.createHash('sha256')
      .update(payload + this.saltKey)
      .digest('hex') + '###' + this.saltIndex
    
    return receivedChecksum === calculatedChecksum
  }

  // Initiate UPI payment
  async initiatePayment(donationId: string, transactionId: string): Promise<UPIPaymentResponse> {
    try {
      // Get donation details
      const donation = await prisma.donation.findUnique({
        where: { id: donationId },
        include: {
          donor: true,
          institution: true
        }
      })

      if (!donation) {
        throw new Error('Donation not found')
      }

      const merchantTransactionId = transactionId
      const amount = Math.round(Number(donation.amount) * 100) // Convert to paise

      const paymentRequest: UPIPaymentRequest = {
        amount,
        currency: 'INR',
        merchantTransactionId,
        merchantUserId: donation.donor.id,
        redirectUrl: `${process.env.NEXTAUTH_URL}/api/payment/upi/callback`,
        redirectMode: 'POST',
        callbackUrl: `${process.env.NEXTAUTH_URL}/api/payment/upi/webhook`,
        mobileNumber: donation.donor.phone || undefined,
        deviceContext: {
          deviceOS: 'WEB'
        },
        paymentInstrument: {
          type: 'PAY_PAGE'
        }
      }

      // Encrypt and encode payload
      const payload = Buffer.from(JSON.stringify(paymentRequest)).toString('base64')
      const endpoint = '/pg/v1/pay'
      const checksum = this.generateChecksum(payload, endpoint)

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'X-MERCHANT-ID': this.merchantId
        },
        body: JSON.stringify({
          request: payload
        })
      })

      const result = await response.json()

      // Update transaction with UPI details
      if (result.success && result.data) {
        await prisma.transaction.update({
          where: { id: transactionId },
          data: {
            status: 'PROCESSING',
            upiTransactionId: result.data.transactionId,
            metadata: {
              upiResponse: result.data,
              paymentUrl: result.data.instrumentResponse?.redirectInfo?.url
            }
          }
        })
      }

      return result

    } catch (error) {
      console.error('UPI payment initiation failed:', error)
      
      // Update transaction status to failed
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'FAILED',
          metadata: {
            error: error instanceof Error ? error.message : 'Unknown error'
          }
        }
      })

      throw error
    }
  }

  // Check payment status
  async checkPaymentStatus(merchantTransactionId: string): Promise<UPIStatusResponse> {
    try {
      const endpoint = `/pg/v1/status/${this.merchantId}/${merchantTransactionId}`
      const checksum = this.generateChecksum('', endpoint)

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'X-MERCHANT-ID': this.merchantId
        }
      })

      const result = await response.json()
      return result

    } catch (error) {
      console.error('UPI status check failed:', error)
      throw error
    }
  }

  // Handle payment callback/webhook
  async handleCallback(callbackData: any): Promise<{ success: boolean; message: string }> {
    try {
      // Verify checksum
      const receivedChecksum = callbackData.checksum
      const payload = callbackData.response

      if (!this.verifyChecksum(receivedChecksum, payload)) {
        throw new Error('Invalid checksum')
      }

      // Decode and parse response
      const decodedResponse = JSON.parse(Buffer.from(payload, 'base64').toString())
      const { merchantTransactionId, transactionId, state, amount } = decodedResponse

      // Find the transaction
      const transaction = await prisma.transaction.findUnique({
        where: { reference: merchantTransactionId },
        include: {
          donation: true
        }
      })

      if (!transaction) {
        throw new Error('Transaction not found')
      }

      // Update transaction and donation status based on payment state
      let transactionStatus: string
      let donationStatus: string

      switch (state) {
        case 'COMPLETED':
          transactionStatus = 'COMPLETED'
          donationStatus = 'COMPLETED'
          
          // Update fund raised amount if donation is linked to a fund
          if (transaction.donation?.fundId) {
            await prisma.fund.update({
              where: { id: transaction.donation.fundId },
              data: {
                raisedAmount: {
                  increment: transaction.amount
                },
                remainingAmount: {
                  decrement: transaction.amount
                }
              }
            })
          }
          break

        case 'FAILED':
          transactionStatus = 'FAILED'
          donationStatus = 'FAILED'
          break

        default:
          transactionStatus = 'PROCESSING'
          donationStatus = 'PROCESSING'
      }

      // Update transaction
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: transactionStatus as any,
          upiTransactionId: transactionId,
          processedAt: state === 'COMPLETED' ? new Date() : null,
          metadata: {
            ...transaction.metadata,
            callbackResponse: decodedResponse
          }
        }
      })

      // Update donation
      if (transaction.donation) {
        await prisma.donation.update({
          where: { id: transaction.donation.id },
          data: {
            status: donationStatus as any,
            upiId: decodedResponse.paymentInstrument?.upi?.vpa,
            processedAt: state === 'COMPLETED' ? new Date() : null
          }
        })

        // Create notification for successful payment
        if (state === 'COMPLETED') {
          await prisma.notification.create({
            data: {
              title: 'Donation Successful',
              message: `Your donation of ₹${Number(transaction.amount)} has been processed successfully.`,
              type: 'DONATION_RECEIVED',
              userId: transaction.userId!,
              data: {
                donationId: transaction.donation.id,
                transactionId: transaction.id,
                amount: transaction.amount
              }
            }
          })
        }
      }

      // Create audit log
      await prisma.auditLog.create({
        data: {
          action: 'PAYMENT',
          entityType: 'Transaction',
          entityId: transaction.id,
          userId: transaction.userId,
          metadata: {
            paymentState: state,
            upiTransactionId: transactionId,
            amount: transaction.amount
          }
        }
      })

      return { success: true, message: 'Callback processed successfully' }

    } catch (error) {
      console.error('UPI callback processing failed:', error)
      return { success: false, message: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  // Refund payment (if supported)
  async refundPayment(transactionId: string, amount?: number): Promise<any> {
    try {
      const transaction = await prisma.transaction.findUnique({
        where: { id: transactionId }
      })

      if (!transaction || !transaction.upiTransactionId) {
        throw new Error('Transaction not found or not paid via UPI')
      }

      const refundAmount = amount ? Math.round(amount * 100) : Math.round(Number(transaction.amount) * 100)
      const refundTransactionId = generateTransactionRef()

      const refundRequest = {
        merchantTransactionId: refundTransactionId,
        originalTransactionId: transaction.upiTransactionId,
        amount: refundAmount,
        callbackUrl: `${process.env.NEXTAUTH_URL}/api/payment/upi/refund-webhook`
      }

      const payload = Buffer.from(JSON.stringify(refundRequest)).toString('base64')
      const endpoint = '/pg/v1/refund'
      const checksum = this.generateChecksum(payload, endpoint)

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'X-MERCHANT-ID': this.merchantId
        },
        body: JSON.stringify({
          request: payload
        })
      })

      const result = await response.json()

      // Create refund transaction record
      if (result.success) {
        await prisma.transaction.create({
          data: {
            type: 'REFUND',
            amount: refundAmount / 100,
            currency: 'INR',
            status: 'PROCESSING',
            description: `Refund for transaction ${transaction.reference}`,
            category: 'ADMINISTRATIVE',
            reference: refundTransactionId,
            userId: transaction.userId,
            institutionId: transaction.institutionId,
            metadata: {
              originalTransactionId: transaction.id,
              refundResponse: result.data
            }
          }
        })
      }

      return result

    } catch (error) {
      console.error('UPI refund failed:', error)
      throw error
    }
  }
}

export const upiService = new UPIPaymentService()