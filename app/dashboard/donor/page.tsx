"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import DonationForm from "@/components/donation-form"
import ImpactReportModal from "@/components/impact-report-modal"
import DonationTracker from "@/components/donation-tracker"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DollarSign, TrendingUp, Users, Eye, Download, Heart, Target, Award, Sparkles, Plus } from "lucide-react"
import { downloadDonationReport } from "@/lib/pdf-generator"

// This will be replaced with real data from API
const defaultDonations = [
  {
    id: "1",
    recipient: "IIT Delhi",
    amount: 2500000,
    date: "2024-01-15",
    purpose: "AI Research Lab Setup",
    status: "Active",
    transparency: 95,
    studentsImpacted: 150,
    location: "New Delhi",
    category: "Research Infrastructure",
  },
  {
    id: "2",
    recipient: "Delhi University",
    amount: 1200000,
    date: "2024-02-20",
    purpose: "Merit Scholarship Program",
    status: "Completed",
    transparency: 88,
    studentsImpacted: 75,
    location: "Delhi",
    category: "Student Support",
  },
  {
    id: "3",
    recipient: "BITS Pilani",
    amount: 3500000,
    date: "2024-03-10",
    purpose: "Innovation Hub Development",
    status: "In Progress",
    transparency: 92,
    studentsImpacted: 200,
    location: "Rajasthan",
    category: "Infrastructure",
  },
]

export default function DonorDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isDonationFormOpen, setIsDonationFormOpen] = useState(false)
  const [selectedDonationForImpact, setSelectedDonationForImpact] = useState<any>(null)
  const [isImpactReportOpen, setIsImpactReportOpen] = useState(false)
  const [donations, setDonations] = useState(defaultDonations)
  const [loadingDonations, setLoadingDonations] = useState(false)
  const [stats, setStats] = useState({
    totalDonated: 0,
    totalStudents: 0,
    avgTransparency: 0,
    totalInstitutions: 0,
    activeProjects: 0,
  })

  // Fetch real donations data
  const fetchDonations = async () => {
    if (!session?.user) return
    
    setLoadingDonations(true)
    try {
      const response = await fetch('/api/donations')
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data && Array.isArray(data.data)) {
          // Transform API data to match our component structure
          const transformedDonations = data.data.map((donation: any) => {
            
            return {
              id: donation.id || `donation-${Date.now()}`,
              recipient: donation.institution?.name || 'Unknown Institution',
              amount: parseFloat(donation.amount) || 0,
              date: donation.donatedAt ? new Date(donation.donatedAt).toISOString().split('T')[0] : 
                    donation.createdAt ? new Date(donation.createdAt).toISOString().split('T')[0] : 
                    new Date().toISOString().split('T')[0],
              purpose: donation.fund?.name || donation.message || 'General Donation',
              status: donation.status === 'COMPLETED' ? 'Completed' : 
                      donation.status === 'PENDING' ? 'In Progress' : 
                      donation.status === 'PROCESSING' ? 'In Progress' : 'Active',
              transparency: 95, // Default transparency score - this could come from institution data
              studentsImpacted: Math.floor((parseFloat(donation.amount) || 0) / 10000), // Estimate: 1 student per ₹10k
              location: donation.institution?.address || donation.institution?.city || 'India',
              category: donation.fund?.purpose || donation.fund?.name ? 'Targeted Fund' : 'General Fund',
              // Additional fields for better tracking
              receiptNumber: donation.receiptNumber,
              paymentMethod: donation.paymentMethod,
              anonymous: donation.anonymous,
              taxBenefit: donation.taxBenefit
            }
          })
          
          setDonations(transformedDonations)
        
          // Calculate stats from real data
          const totalDonated = transformedDonations.reduce((sum: number, d: any) => sum + (d.amount || 0), 0)
          const totalStudents = transformedDonations.reduce((sum: number, d: any) => sum + (d.studentsImpacted || 0), 0)
          const avgTransparency = transformedDonations.length > 0 
            ? Math.round(transformedDonations.reduce((sum: number, d: any) => sum + (d.transparency || 0), 0) / transformedDonations.length)
            : 0
          
          // Calculate unique institutions
          const uniqueInstitutions = new Set(transformedDonations.map(d => d.recipient).filter(Boolean))
          const totalInstitutions = uniqueInstitutions.size
          
          // Calculate active projects (donations that are not completed)
          const activeProjects = transformedDonations.filter(d => d.status !== 'Completed').length
          
          setStats({ totalDonated, totalStudents, avgTransparency, totalInstitutions, activeProjects })
        } else {
          console.log('API returned no valid data, using default donations')
          setDonations(defaultDonations)
          // Use default stats
          const totalDonated = defaultDonations.reduce((sum, d) => sum + d.amount, 0)
          const totalStudents = defaultDonations.reduce((sum, d) => sum + d.studentsImpacted, 0)
          const avgTransparency = Math.round(
            defaultDonations.reduce((sum, d) => sum + d.transparency, 0) / defaultDonations.length
          )
          const uniqueInstitutions = new Set(defaultDonations.map(d => d.recipient))
          const totalInstitutions = uniqueInstitutions.size
          const activeProjects = defaultDonations.filter(d => d.status !== 'Completed').length
          setStats({ totalDonated, totalStudents, avgTransparency, totalInstitutions, activeProjects })
        }
      } else {
        console.log('API request failed with status:', response.status)
        const errorData = await response.text()
        console.log('Error response:', errorData)
        
        // Fallback to default data if API fails
        setDonations(defaultDonations)
        const totalDonated = defaultDonations.reduce((sum, d) => sum + d.amount, 0)
        const totalStudents = defaultDonations.reduce((sum, d) => sum + d.studentsImpacted, 0)
        const avgTransparency = Math.round(
          defaultDonations.reduce((sum, d) => sum + d.transparency, 0) / defaultDonations.length
        )
        const uniqueInstitutions = new Set(defaultDonations.map(d => d.recipient))
        const totalInstitutions = uniqueInstitutions.size
        const activeProjects = defaultDonations.filter(d => d.status !== 'Completed').length
        setStats({ totalDonated, totalStudents, avgTransparency, totalInstitutions, activeProjects })
      }
    } catch (error) {
      console.error('Failed to fetch donations:', error)
      // Use default stats on error
      const totalDonated = defaultDonations.reduce((sum, d) => sum + d.amount, 0)
      const totalStudents = defaultDonations.reduce((sum, d) => sum + d.studentsImpacted, 0)
      const avgTransparency = Math.round(
        defaultDonations.reduce((sum, d) => sum + d.transparency, 0) / defaultDonations.length
      )
      const uniqueInstitutions = new Set(defaultDonations.map(d => d.recipient))
      const totalInstitutions = uniqueInstitutions.size
      const activeProjects = defaultDonations.filter(d => d.status !== 'Completed').length
      setStats({ totalDonated, totalStudents, avgTransparency, totalInstitutions, activeProjects })
    } finally {
      setLoadingDonations(false)
    }
  }

  // Fetch donations when component mounts and user is authenticated
  useEffect(() => {
    if (session?.user) {
      fetchDonations()
    }
  }, [session?.user])

  // Handler for viewing impact report
  const handleViewImpact = (donation: any) => {
    setSelectedDonationForImpact(donation)
    setIsImpactReportOpen(true)
  }

  // Handler for downloading PDF report
  const handleDownloadReport = (donation: any) => {
    try {
      const reportData = {
        donation,
        donor: {
          name: session?.user?.name || 'Donor',
          email: session?.user?.email || 'donor@example.com'
        },
        impact: {
          studentsHelped: donation.studentsImpacted,
          facilitiesImproved: Math.floor(donation.amount / 500000),
          programsSupported: Math.floor(donation.amount / 250000),
          fundsUtilized: 85 // Default utilization percentage
        }
      }
      
      downloadDonationReport(reportData)
    } catch (error) {
      console.error('Error downloading report:', error)
    }
  }

  useEffect(() => {
    if (status === "loading") return
    
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (session.user.role !== "DONOR") {
      router.push("/")
      return
    }
  }, [session, status, router])

  if (status === "loading" || !session?.user || session.user.role !== "DONOR") {
    return <div>Loading...</div>
  }

  return (
    <DashboardLayout title="Donor Dashboard">
      <div className="mb-8 p-6 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 rounded-2xl border border-emerald-200/20 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl">
            <Heart className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Welcome back, {session.user.name}
            </h2>
            <p className="text-muted-foreground">Your impact is transforming Indian education</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-emerald-600">₹{(stats.totalDonated / 100000).toFixed(1)}L</div>
            <div className="text-xs text-muted-foreground">Total Impact</div>
          </div>
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-teal-600">{stats.totalStudents}+</div>
            <div className="text-xs text-muted-foreground">Lives Changed</div>
          </div>
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-cyan-600">{stats.avgTransparency}%</div>
            <div className="text-xs text-muted-foreground">Transparency</div>
          </div>
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-emerald-600">{stats.totalInstitutions}</div>
            <div className="text-xs text-muted-foreground">Institutions</div>
          </div>
        </div>
        <div className="mt-6">
          <Button 
            onClick={() => setIsDonationFormOpen(true)}
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg hover:shadow-xl transition-all duration-300"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            Make New Donation
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="border-0 bg-gradient-to-br from-emerald-50 to-emerald-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700">Total Donated</CardTitle>
            <div className="p-2 bg-emerald-500 rounded-lg">
              <DollarSign className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">₹{(stats.totalDonated / 100000).toFixed(1)}L</div>
            <p className="text-xs text-emerald-600/70 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +12% from last year
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-teal-50 to-teal-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-teal-700">Students Impacted</CardTitle>
            <div className="p-2 bg-teal-500 rounded-lg">
              <Users className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-teal-600">{stats.totalStudents}+</div>
            <p className="text-xs text-teal-600/70">Across premier institutions</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-cyan-50 to-cyan-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-cyan-700">Avg Transparency</CardTitle>
            <div className="p-2 bg-cyan-500 rounded-lg">
              <Award className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-cyan-600">{stats.avgTransparency}%</div>
            <p className="text-xs text-cyan-600/70">Industry leading</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-emerald-50 to-teal-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700">Active Projects</CardTitle>
            <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg">
              <Target className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{stats.activeProjects}</div>
            <p className="text-xs text-emerald-600/70">Currently tracking</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-gray-50/50">
        <CardHeader className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Your Donation Portfolio</CardTitle>
              <CardDescription>Track the real-time impact of your contributions to Indian education</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {loadingDonations ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
              <span className="ml-3 text-gray-600">Loading your donations...</span>
            </div>
          ) : (
            <div className="space-y-6">
              {donations.map((donation, index) => (
              <div
                key={donation.id}
                className="group relative overflow-hidden border-0 bg-gradient-to-r from-white to-gray-50/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                <div className="relative flex justify-between items-start mb-4 z-10">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl">
                      <Award className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{donation.recipient}</h3>
                      <p className="text-emerald-600 font-medium">{donation.purpose}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>📅 {new Date(donation.date).toLocaleDateString("en-IN")}</span>
                        <span>📍 {donation.location}</span>
                        <Badge variant="outline" className="text-xs">
                          {donation.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                      ₹{(donation.amount / 100000).toFixed(1)}L
                    </p>
                    <Badge
                      variant={
                        donation.status === "Completed"
                          ? "default"
                          : donation.status === "Active"
                            ? "secondary"
                            : "outline"
                      }
                      className="mt-2"
                    >
                      {donation.status}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 relative z-10">
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Eye className="h-4 w-4 text-emerald-500" />
                      Transparency Score
                    </p>
                    <div className="flex items-center space-x-3">
                      <Progress value={donation.transparency} className="flex-1 h-2" />
                      <span className="text-sm font-bold text-emerald-600">{donation.transparency}%</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Users className="h-4 w-4 text-teal-500" />
                      Students Impacted
                    </p>
                    <p className="text-2xl font-bold text-teal-600">{donation.studentsImpacted}+</p>
                  </div>

                  <div className="flex gap-2 relative z-10">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 hover:bg-emerald-50 hover:border-emerald-200 bg-white relative z-10 cursor-pointer"
                      style={{ zIndex: 100, position: 'relative', pointerEvents: 'auto' }}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleViewImpact(donation)
                      }}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Impact
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 hover:bg-teal-50 hover:border-teal-200 bg-white relative z-10 cursor-pointer"
                      style={{ zIndex: 100, position: 'relative', pointerEvents: 'auto' }}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleDownloadReport(donation)
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Report
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            </div>
          )}
        </CardContent>
        </Card>

        {/* Real-time Donation Tracking */}
        <DonationTracker showAll={true} />

        {/* Donation Form Modal */}
        <Dialog open={isDonationFormOpen} onOpenChange={setIsDonationFormOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Make a Donation</DialogTitle>
            </DialogHeader>
            <DonationForm 
              onSuccess={() => {
                setIsDonationFormOpen(false)
                // Refresh donation data after successful donation
                fetchDonations()
              }}
              onCancel={() => setIsDonationFormOpen(false)}
            />
          </DialogContent>
        </Dialog>

        {/* Impact Report Modal */}
        <ImpactReportModal
          isOpen={isImpactReportOpen}
          onClose={() => {
            setIsImpactReportOpen(false)
            setSelectedDonationForImpact(null)
          }}
          donation={selectedDonationForImpact}
        />
    </DashboardLayout>
  )
}
