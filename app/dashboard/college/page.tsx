"use client"

import { useSession } from "next-auth/react"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DollarSign,
  FileText,
  TrendingUp,
  Upload,
  Eye,
  GraduationCap,
  Building2,
  Award,
  Clock,
  CheckCircle,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const mockReceivedDonations = [
  {
    id: "1",
    donor: "Tata Education Trust",
    amount: 5000000,
    date: "2024-01-15",
    purpose: "Computer Science Department Upgrade",
    status: "Active",
    reportSubmitted: true,
    studentsServed: 150,
    category: "Infrastructure",
    nextReportDue: "2024-04-15",
  },
  {
    id: "2",
    donor: "Infosys Foundation",
    amount: 3000000,
    date: "2024-02-10",
    purpose: "Digital Library & Learning Center",
    status: "Completed",
    reportSubmitted: true,
    studentsServed: 500,
    category: "Education",
    nextReportDue: null,
  },
  {
    id: "3",
    donor: "Wipro Cares",
    amount: 7500000,
    date: "2024-03-05",
    purpose: "AI Research Lab Equipment",
    status: "In Progress",
    reportSubmitted: false,
    studentsServed: 200,
    category: "Research",
    nextReportDue: "2024-04-05",
  },
]

const totalReceived = mockReceivedDonations.reduce((sum, donation) => sum + donation.amount, 0)
const totalStudentsServed = mockReceivedDonations.reduce((sum, donation) => sum + donation.studentsServed, 0)
const reportsSubmitted = mockReceivedDonations.filter((d) => d.reportSubmitted).length
const transparencyScore = Math.round((reportsSubmitted / mockReceivedDonations.length) * 100)

export default function CollegeDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (session.user.role !== "COLLEGE_ADMIN") {
      router.push("/")
      return
    }
  }, [session, status, router])

  if (status === "loading" || !session?.user || session.user.role !== "COLLEGE_ADMIN") {
    return <div>Loading...</div>
  }

  return (
    <DashboardLayout title="College Dashboard">
      <div className="mb-8 p-6 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 rounded-2xl border border-blue-200/20 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Welcome, {session.user.name}
            </h2>
            <p className="text-muted-foreground">Managing transparency for educational excellence</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-blue-600">₹{(totalReceived / 100000).toFixed(1)}L</div>
            <div className="text-xs text-muted-foreground">Total Received</div>
          </div>
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-indigo-600">{totalStudentsServed}+</div>
            <div className="text-xs text-muted-foreground">Students Served</div>
          </div>
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-purple-600">{transparencyScore}%</div>
            <div className="text-xs text-muted-foreground">Transparency</div>
          </div>
          <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-blue-600">3</div>
            <div className="text-xs text-muted-foreground">Active Grants</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Total Received</CardTitle>
            <div className="p-2 bg-blue-500 rounded-lg">
              <DollarSign className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">₹{(totalReceived / 100000).toFixed(1)}L</div>
            <p className="text-xs text-blue-600/70 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +18% from last year
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-indigo-50 to-indigo-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-indigo-700">Students Served</CardTitle>
            <div className="p-2 bg-indigo-500 rounded-lg">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600">{totalStudentsServed}+</div>
            <p className="text-xs text-indigo-600/70">Direct beneficiaries</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Transparency Score</CardTitle>
            <div className="p-2 bg-purple-500 rounded-lg">
              <Award className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{transparencyScore}%</div>
            <p className="text-xs text-purple-600/70">Reports on time</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-100/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Active Grants</CardTitle>
            <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
              <FileText className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">2</div>
            <p className="text-xs text-blue-600/70">Requiring reports</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8 border-0 shadow-xl bg-gradient-to-br from-white to-gray-50/50">
        <CardHeader className="bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-t-lg">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-blue-500" />
            Quick Actions
          </CardTitle>
          <CardDescription>Manage your donation reporting and transparency efficiently</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-24 flex flex-col items-center justify-center space-y-3 bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300">
              <Upload className="h-8 w-8" />
              <span className="font-medium">Submit Report</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center space-y-3 border-2 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300 transition-all duration-300 bg-transparent"
            >
              <FileText className="h-8 w-8 text-indigo-600" />
              <span className="font-medium text-indigo-700">View Templates</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center space-y-3 border-2 border-purple-200 hover:bg-purple-50 hover:border-purple-300 transition-all duration-300 bg-transparent"
            >
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <span className="font-medium text-purple-700">Analytics</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-gray-50/50">
        <CardHeader className="bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Received Donations</CardTitle>
              <CardDescription>Manage transparency reports and track fund utilization</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-6">
            {mockReceivedDonations.map((donation, index) => (
              <div
                key={donation.id}
                className="group relative overflow-hidden border-0 bg-gradient-to-r from-white to-gray-50/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="relative flex justify-between items-start mb-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
                      <Building2 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{donation.donor}</h3>
                      <p className="text-blue-600 font-medium">{donation.purpose}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>📅 {new Date(donation.date).toLocaleDateString("en-IN")}</span>
                        <Badge variant="outline" className="text-xs">
                          {donation.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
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

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-blue-500" />
                      Students Served
                    </p>
                    <p className="text-2xl font-bold text-blue-600">{donation.studentsServed}+</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-indigo-500" />
                      Report Status
                    </p>
                    <Badge variant={donation.reportSubmitted ? "default" : "destructive"} className="text-sm">
                      {donation.reportSubmitted ? "✓ Submitted" : "⏳ Pending"}
                    </Badge>
                  </div>

                  {donation.nextReportDue && (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-purple-500" />
                        Next Report Due
                      </p>
                      <p className="text-sm font-medium text-purple-600">
                        {new Date(donation.nextReportDue).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {!donation.reportSubmitted ? (
                      <Button
                        size="sm"
                        className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Submit Report
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 hover:bg-blue-50 hover:border-blue-200 bg-transparent"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Report
                      </Button>
                    )}
                  </div>
                </div>

                {donation.status === "Active" && donation.nextReportDue && (
                  <div className="mt-4 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200/50">
                    <p className="text-sm text-blue-700 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <strong>Next Report Due:</strong> {new Date(donation.nextReportDue).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
