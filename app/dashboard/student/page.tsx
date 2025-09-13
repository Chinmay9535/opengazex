"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import ScholarshipApplicationForm from "@/components/scholarship-application-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DollarSign, BookOpen, Award, TrendingUp, Search, MessageSquare, FileText, Plus } from "lucide-react"

// Mock data for student dashboard
const mockBenefits = [
  {
    id: "1",
    program: "Computer Science Lab Equipment",
    donor: "John Donor",
    amount: 50000,
    beneficiaries: 150,
    yourBenefit: "Access to new programming workstations",
    impactScore: 95,
    date: "2024-01-15",
  },
  {
    id: "2",
    program: "Library Renovation",
    donor: "Anonymous Donor",
    amount: 30000,
    beneficiaries: 500,
    yourBenefit: "Improved study spaces and resources",
    impactScore: 88,
    date: "2024-02-10",
  },
  {
    id: "3",
    program: "Scholarship Fund",
    donor: "Community Foundation",
    amount: 25000,
    beneficiaries: 75,
    yourBenefit: "Partial tuition assistance",
    impactScore: 92,
    date: "2024-02-20",
  },
]

const totalFunding = mockBenefits.reduce((sum, benefit) => sum + benefit.amount, 0)
const avgImpactScore = Math.round(
  mockBenefits.reduce((sum, benefit) => sum + benefit.impactScore, 0) / mockBenefits.length,
)

export default function StudentDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isApplicationFormOpen, setIsApplicationFormOpen] = useState(false)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (session.user.role !== "STUDENT") {
      router.push("/")
      return
    }
  }, [session, status, router])

  if (status === "loading" || !session?.user || session.user.role !== "STUDENT") {
    return <div>Loading...</div>
  }

  return (
    <DashboardLayout title="Student Dashboard">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Funding Impact</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalFunding.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Benefiting your education</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Programs Accessed</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockBenefits.length}</div>
            <p className="text-xs text-muted-foreground">Active programs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impact Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgImpactScore}%</div>
            <p className="text-xs text-muted-foreground">Average program effectiveness</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transparency Level</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">High</div>
            <p className="text-xs text-muted-foreground">Full visibility available</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Apply for scholarships and explore funding opportunities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button 
              className="h-20 flex flex-col items-center justify-center space-y-2 bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              onClick={() => setIsApplicationFormOpen(true)}
            >
              <Plus className="h-6 w-6" />
              <span>Apply for Scholarship</span>
            </Button>
            <Button className="h-20 flex flex-col items-center justify-center space-y-2">
              <Search className="h-6 w-6" />
              <span>Explore Funding</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2 bg-transparent"
            >
              <MessageSquare className="h-6 w-6" />
              <span>Provide Feedback</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2 bg-transparent"
            >
              <Award className="h-6 w-6" />
              <span>View Impact</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Programs Benefiting You */}
      <Card>
        <CardHeader>
          <CardTitle>Programs Benefiting You</CardTitle>
          <CardDescription>See how donations are directly impacting your education</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {mockBenefits.map((benefit) => (
              <div key={benefit.id} className="border rounded-lg p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold">{benefit.program}</h3>
                    <p className="text-gray-600">Funded by: {benefit.donor}</p>
                    <p className="text-sm text-gray-500">Started on {new Date(benefit.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">${benefit.amount.toLocaleString()}</p>
                    <p className="text-sm text-gray-500">{benefit.beneficiaries} students</p>
                  </div>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-green-800 mb-1">Your Direct Benefit:</p>
                  <p className="text-green-700">{benefit.yourBenefit}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Program Impact Score</p>
                    <div className="flex items-center space-x-2">
                      <Progress value={benefit.impactScore} className="flex-1" />
                      <span className="text-sm font-medium">{benefit.impactScore}%</span>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" size="sm">
                      <Search className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Feedback
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transparency Insights */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Transparency Insights</CardTitle>
          <CardDescription>Understanding how your institution uses donations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold">Recent Updates</h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">New lab equipment installed</p>
                    <p className="text-xs text-gray-500">Computer Science Department - 2 days ago</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Scholarship recipients announced</p>
                    <p className="text-xs text-gray-500">Financial Aid Office - 1 week ago</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Library renovation completed</p>
                    <p className="text-xs text-gray-500">Campus Facilities - 2 weeks ago</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Impact Metrics</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Academic Resources</span>
                  <Badge variant="secondary">95% Satisfaction</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Infrastructure</span>
                  <Badge variant="secondary">88% Improved</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Student Support</span>
                  <Badge variant="secondary">92% Effective</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        </Card>

        {/* Scholarship Application Form Modal */}
        <Dialog open={isApplicationFormOpen} onOpenChange={setIsApplicationFormOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Scholarship Application</DialogTitle>
            </DialogHeader>
            <ScholarshipApplicationForm 
              onSuccess={() => {
                setIsApplicationFormOpen(false)
                // Optionally refresh application data here
              }}
              onCancel={() => setIsApplicationFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
    </DashboardLayout>
  )
}
