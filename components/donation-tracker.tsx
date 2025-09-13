"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Bell, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  Users, 
  IndianRupee,
  Zap,
  Activity
} from "lucide-react"
import { toast } from "sonner"

interface DonationUpdate {
  id: string
  type: 'status_change' | 'impact_update' | 'milestone' | 'usage_update'
  message: string
  timestamp: Date
  donation?: {
    id: string
    recipient: string
    amount: number
    purpose: string
  }
  data?: any
}

interface DonationTrackerProps {
  donationId?: string
  showAll?: boolean
}

export default function DonationTracker({ donationId, showAll = false }: DonationTrackerProps) {
  const [updates, setUpdates] = useState<DonationUpdate[]>([])
  const [loading, setLoading] = useState(false)
  const [isLiveMode, setIsLiveMode] = useState(false)

  // Mock real-time updates - in production this would use WebSocket or Server-Sent Events
  const generateMockUpdate = (): DonationUpdate => {
    const types: DonationUpdate['type'][] = ['status_change', 'impact_update', 'milestone', 'usage_update']
    const randomType = types[Math.floor(Math.random() * types.length)]
    
    const mockMessages = {
      status_change: [
        'Your donation payment has been processed successfully',
        'Donation funds have been transferred to the institution',
        'Tax receipt has been generated and sent to your email'
      ],
      impact_update: [
        '5 new students enrolled using your scholarship donation',
        'New laboratory equipment purchased with your contribution',
        '15 students graduated with support from your donation'
      ],
      milestone: [
        'Project milestone achieved: Infrastructure setup completed',
        'Halfway point reached in scholarship distribution',
        'Research project funded by your donation published results'
      ],
      usage_update: [
        '₹50,000 allocated for student scholarships from your donation',
        '₹30,000 used for laboratory equipment purchase',
        '₹20,000 invested in research and development activities'
      ]
    }

    return {
      id: Math.random().toString(36).substr(2, 9),
      type: randomType,
      message: mockMessages[randomType][Math.floor(Math.random() * mockMessages[randomType].length)],
      timestamp: new Date(),
      donation: {
        id: 'donation_123',
        recipient: 'IIT Delhi',
        amount: 100000,
        purpose: 'AI Research Lab'
      }
    }
  }

  // Simulate fetching updates
  const fetchUpdates = async () => {
    setLoading(true)
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Generate mock updates
    const mockUpdates: DonationUpdate[] = Array.from({ length: 5 }, () => ({
      ...generateMockUpdate(),
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) // Random time in last 7 days
    })).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    
    setUpdates(mockUpdates)
    setLoading(false)
  }

  // Real-time updates simulation
  useEffect(() => {
    if (!isLiveMode) return

    const interval = setInterval(() => {
      const newUpdate = generateMockUpdate()
      setUpdates(prev => [newUpdate, ...prev].slice(0, 20)) // Keep only latest 20 updates
      
      // Show toast notification for new updates
      toast.success('New donation update received!', {
        description: newUpdate.message,
        action: {
          label: 'View',
          onClick: () => console.log('View update:', newUpdate)
        }
      })
    }, 10000 + Math.random() * 20000) // Random interval between 10-30 seconds

    return () => clearInterval(interval)
  }, [isLiveMode])

  useEffect(() => {
    fetchUpdates()
  }, [donationId])

  const getUpdateIcon = (type: DonationUpdate['type']) => {
    switch (type) {
      case 'status_change': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'impact_update': return <Users className="h-4 w-4 text-blue-500" />
      case 'milestone': return <TrendingUp className="h-4 w-4 text-purple-500" />
      case 'usage_update': return <IndianRupee className="h-4 w-4 text-orange-500" />
      default: return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const getUpdateColor = (type: DonationUpdate['type']) => {
    switch (type) {
      case 'status_change': return 'bg-green-100 text-green-800'
      case 'impact_update': return 'bg-blue-100 text-blue-800'
      case 'milestone': return 'bg-purple-100 text-purple-800'
      case 'usage_update': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            <CardTitle>Real-time Donation Tracking</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={isLiveMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsLiveMode(!isLiveMode)}
            >
              <Zap className="h-4 w-4 mr-2" />
              {isLiveMode ? 'Live' : 'Enable Live Updates'}
            </Button>
            {isLiveMode && (
              <Badge className="bg-green-100 text-green-800 animate-pulse">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Live
              </Badge>
            )}
          </div>
        </div>
        <CardDescription>
          Track your donation impact and usage in real-time
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-100">
                  <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Bell className="h-8 w-8 mx-auto mb-3 opacity-50" />
            <p>No updates available yet</p>
            <p className="text-sm">Check back later for donation progress updates</p>
          </div>
        ) : (
          <div className="space-y-3">
            {updates.map((update) => (
              <div
                key={update.id}
                className="flex items-start gap-3 p-3 rounded-lg border bg-gradient-to-r from-white to-gray-50/50 hover:shadow-md transition-shadow"
              >
                <div className="flex-shrink-0 mt-1">
                  {getUpdateIcon(update.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className={getUpdateColor(update.type)}>
                      {update.type.replace('_', ' ')}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatTimeAgo(update.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 mb-1">
                    {update.message}
                  </p>
                  {update.donation && (
                    <p className="text-xs text-gray-600">
                      {update.donation.purpose} • {update.donation.recipient} • ₹{update.donation.amount.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
            
            <div className="text-center pt-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fetchUpdates}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                    Loading...
                  </>
                ) : (
                  'Load More Updates'
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}