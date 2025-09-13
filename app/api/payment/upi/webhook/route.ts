import { NextRequest, NextResponse } from 'next/server'
import { upiService } from '@/lib/payment/upi'
import { withSecurity, withRateLimit } from '@/lib/middleware'

export async function POST(req: NextRequest) {
  try {
    // Rate limiting for webhook
    const rateLimitResponse = await withRateLimit(req, 'payment')
    if (rateLimitResponse) return rateLimitResponse

    // Parse webhook data
    const callbackData = await req.json()
    
    // Handle the UPI callback
    const result = await upiService.handleCallback(callbackData)
    
    if (result.success) {
      const response = NextResponse.json({ 
        success: true, 
        message: result.message 
      })
      return withSecurity(response)
    } else {
      const response = NextResponse.json({ 
        success: false, 
        message: result.message 
      }, { status: 400 })
      return withSecurity(response)
    }

  } catch (error) {
    console.error('UPI webhook error:', error)
    
    const response = NextResponse.json({
      success: false,
      message: 'Webhook processing failed'
    }, { status: 500 })
    
    return withSecurity(response)
  }
}

export async function OPTIONS() {
  const response = new NextResponse(null, { status: 200 })
  return withSecurity(response)
}