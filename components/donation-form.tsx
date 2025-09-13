"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Heart, 
  CreditCard, 
  Smartphone, 
  Building, 
  Target, 
  Users, 
  BookOpen, 
  Wrench,
  AlertCircle,
  CheckCircle,
  Clock,
  IndianRupee
} from "lucide-react"
import { toast } from "sonner"

interface DonationFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

interface Institution {
  id: string
  name: string
  code: string
  type: string
  address: any
  contactInfo: any
  establishedYear: number
  funds: Fund[]
}

interface Fund {
  id: string
  name: string
  purpose: string
  description: string
  targetAmount: number
  raisedAmount: number
}

export default function DonationForm({ onSuccess, onCancel }: DonationFormProps) {
  const { data: session } = useSession()
  const [institutions, setInstitutions] = useState<Institution[]>([])
  const [loadingInstitutions, setLoadingInstitutions] = useState(false)
  const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null)
  const [selectedFund, setSelectedFund] = useState<Fund | null>(null)
  const [donationAmount, setDonationAmount] = useState("")
  const [customAmount, setCustomAmount] = useState("")
  const [donationMessage, setDonationMessage] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi')
  const [isProcessing, setIsProcessing] = useState(false)
  const [step, setStep] = useState<'select' | 'amount' | 'payment' | 'confirmation'>('select')

  // Fetch institutions from API
  useEffect(() => {
    const fetchInstitutions = async () => {
      setLoadingInstitutions(true)
      try {
        const response = await fetch('/api/institutions')
        if (response.ok) {
          const data = await response.json()
          setInstitutions(data.data || [])
        } else {
          console.error('Failed to fetch institutions:', response.statusText)
        }
      } catch (error) {
        console.error('Failed to fetch institutions:', error)
      } finally {
        setLoadingInstitutions(false)
      }
    }

    fetchInstitutions()
  }, [])

  const predefinedAmounts = [1000, 5000, 10000, 25000, 50000, 100000]

  const handleInstitutionSelect = (institution: Institution, fund?: Fund) => {
    setSelectedInstitution(institution)
    setSelectedFund(fund || null)
    setStep('amount')
  }

  const handleAmountSelect = (amount: number) => {
    setDonationAmount(amount.toString())
    setCustomAmount('')
  }

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value)
    setDonationAmount(value)
  }

  const handleProceedToPayment = () => {
    if (!donationAmount || parseInt(donationAmount) < 100) {
      toast.error("Minimum donation amount is ₹100")
      return
    }
    setStep('payment')
  }

  const handlePaymentSubmit = async () => {
    setIsProcessing(true)
    
    try {
      // Step 1: Create donation record in our database
      const donationResponse = await fetch('/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseInt(donationAmount),
          paymentMethod: paymentMethod === 'upi' ? 'UPI' : 
                       paymentMethod === 'card' ? 'CREDIT_CARD' : 
                       paymentMethod === 'netbanking' ? 'NET_BANKING' : 'UPI',
          institutionId: selectedInstitution?.id,
          fundId: selectedFund?.id,
          message: donationMessage,
          anonymous: false,
          taxBenefit: true,
        }),
      })

      if (!donationResponse.ok) {
        throw new Error('Failed to create donation record')
      }

      const donationData = await donationResponse.json()
      
      // Step 2: Initiate payment with Razorpay
      const paymentResponse = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          donationId: donationData.data.id,
          amount: parseInt(donationAmount),
          currency: 'INR',
          paymentMethod: paymentMethod,
        }),
      })

      if (!paymentResponse.ok) {
        throw new Error('Failed to initiate payment')
      }

      const paymentData = await paymentResponse.json()
      
      // Step 3: For demo purposes, simulate successful payment
      // In real implementation, this would redirect to Razorpay
      if (paymentData.success) {
        // Simulate payment verification
        const verifyResponse = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            razorpayOrderId: paymentData.orderId,
            razorpayPaymentId: 'pay_demo_' + Date.now(),
            razorpaySignature: 'demo_signature_' + Date.now(),
            donationId: donationData.data.id,
          }),
        })

        if (verifyResponse.ok) {
          setStep('confirmation')
          toast.success("Donation successful! Thank you for your contribution.")
          
          // Call success callback after a delay
          setTimeout(() => {
            onSuccess?.()
          }, 2000)
        } else {
          throw new Error('Payment verification failed')
        }
      }
      
    } catch (error) {
      console.error('Payment error:', error)
      toast.error(error instanceof Error ? error.message : "Payment failed. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  if (step === 'select') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose an Institution to Support</h2>
          <p className="text-gray-600">Select from active institutions and funds</p>
        </div>

        {loadingInstitutions ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading institutions...</span>
          </div>
        ) : (
          <div className="grid gap-6">
            {institutions.map((institution) => (
              <Card 
                key={institution.id} 
                className="border-0 bg-gradient-to-r from-white to-gray-50/50"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <Building className="h-5 w-5" />
                      <CardTitle className="text-lg">{institution.name}</CardTitle>
                    </div>
                    <Badge variant="outline">{institution.code}</Badge>
                  </div>
                  <CardDescription className="text-sm">
                    {institution.address?.city}, {institution.address?.state} • Est. {institution.establishedYear}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* General donation option */}
                    <div className="p-3 border rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
                         onClick={() => handleInstitutionSelect(institution)}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-blue-600">General Fund</h4>
                          <p className="text-sm text-gray-600">Support the institution's general activities</p>
                        </div>
                        <Button variant="outline" size="sm">Select</Button>
                      </div>
                    </div>
                    
                    {/* Specific funds */}
                    {institution.funds.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2">Specific Funds:</h4>
                        <div className="space-y-2">
                          {institution.funds.map((fund) => (
                            <div key={fund.id} className="p-3 border rounded-lg hover:bg-green-50 cursor-pointer transition-colors"
                                 onClick={() => handleInstitutionSelect(institution, fund)}>
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h5 className="font-medium text-green-600">{fund.name}</h5>
                                  <p className="text-sm text-gray-600 mt-1">{fund.description}</p>
                                  <div className="mt-2">
                                    <div className="flex justify-between text-sm mb-1">
                                      <span>Progress</span>
                                      <span>₹{(fund.raisedAmount / 100000).toFixed(1)}L / ₹{(fund.targetAmount / 100000).toFixed(1)}L</span>
                                    </div>
                                    <Progress value={(fund.raisedAmount / fund.targetAmount) * 100} className="h-1" />
                                  </div>
                                </div>
                                <Button variant="outline" size="sm" className="ml-3">Select</Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (step === 'amount' && selectedInstitution) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Donation Amount</h2>
          <p className="text-gray-600">Supporting: <strong>{selectedInstitution.name}</strong>
            {selectedFund && <span> - {selectedFund.name}</span>}
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">Quick amounts</Label>
                <div className="grid grid-cols-3 gap-3">
                  {predefinedAmounts.map((amount) => (
                    <Button
                      key={amount}
                      variant={donationAmount === amount.toString() ? "default" : "outline"}
                      className="h-12 text-base font-medium"
                      onClick={() => handleAmountSelect(amount)}
                    >
                      ₹{amount.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="customAmount" className="text-base font-medium">Or enter custom amount</Label>
                <div className="relative mt-2">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="customAmount"
                    type="number"
                    placeholder="Enter amount"
                    value={customAmount}
                    onChange={(e) => handleCustomAmountChange(e.target.value)}
                    className="pl-10 h-12 text-base"
                    min="100"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="message" className="text-base font-medium">Message (Optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Leave a message of support..."
                  value={donationMessage}
                  onChange={(e) => setDonationMessage(e.target.value)}
                  className="mt-2 min-h-20"
                />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('select')} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleProceedToPayment} className="flex-1">
                  Proceed to Payment
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === 'payment' && selectedInstitution) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Payment Method</h2>
          <p className="text-gray-600">Donation Amount: <strong>₹{parseInt(donationAmount).toLocaleString()}</strong></p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">Select Payment Method</Label>
                <div className="grid gap-3">
                  <Button
                    variant={paymentMethod === 'upi' ? "default" : "outline"}
                    className="h-16 justify-start text-left"
                    onClick={() => setPaymentMethod('upi')}
                  >
                    <Smartphone className="h-6 w-6 mr-3" />
                    <div>
                      <div className="font-medium">UPI Payment</div>
                      <div className="text-sm opacity-70">Pay using any UPI app</div>
                    </div>
                  </Button>
                  
                  <Button
                    variant={paymentMethod === 'card' ? "default" : "outline"}
                    className="h-16 justify-start text-left"
                    onClick={() => setPaymentMethod('card')}
                  >
                    <CreditCard className="h-6 w-6 mr-3" />
                    <div>
                      <div className="font-medium">Credit/Debit Card</div>
                      <div className="text-sm opacity-70">Secure card payment</div>
                    </div>
                  </Button>
                  
                  <Button
                    variant={paymentMethod === 'netbanking' ? "default" : "outline"}
                    className="h-16 justify-start text-left"
                    onClick={() => setPaymentMethod('netbanking')}
                  >
                    <Building className="h-6 w-6 mr-3" />
                    <div>
                      <div className="font-medium">Net Banking</div>
                      <div className="text-sm opacity-70">Pay through your bank</div>
                    </div>
                  </Button>
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span>Donation Amount</span>
                    <span>₹{parseInt(donationAmount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Platform Fee</span>
                    <span>₹0</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-medium">
                    <span>Total</span>
                    <span>₹{parseInt(donationAmount).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('amount')} className="flex-1">
                  Back
                </Button>
                <Button 
                  onClick={handlePaymentSubmit} 
                  className="flex-1"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Heart className="h-4 w-4 mr-2" />
                      Donate Now
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === 'confirmation' && selectedInstitution) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Donation Successful!</h2>
          <p className="text-gray-600">Thank you for supporting {selectedInstitution.name}
            {selectedFund && <span> - {selectedFund.name}</span>}
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">₹{parseInt(donationAmount).toLocaleString()}</div>
                <div className="text-sm text-green-600">Donated Successfully</div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Institution</span>
                  <span className="font-medium">{selectedInstitution.name}</span>
                </div>
                {selectedFund && (
                  <div className="flex justify-between">
                    <span>Fund</span>
                    <span className="font-medium">{selectedFund.name}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Payment Method</span>
                  <span className="font-medium capitalize">{paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transaction ID</span>
                  <span className="font-medium">TXN{Date.now()}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 mb-3">
                  <strong>What happens next?</strong>
                </p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• You'll receive a tax-deductible receipt via email</li>
                  <li>• Track your donation impact in your dashboard</li>
                  <li>• Get updates on how your contribution is being used</li>
                  <li>• Receive progress reports from the institution</li>
                </ul>
              </div>

              <Button onClick={onSuccess} className="w-full">
                View in Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}