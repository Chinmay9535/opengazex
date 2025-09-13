"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, DollarSign, Trophy, Users, CheckCircle, Upload, Award } from "lucide-react"
import DashboardLayout from "@/components/dashboard-layout"

export default function CommitteeDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (session.user.role !== "COMMITTEE") {
      router.push("/")
      return
    }
  }, [session, status, router])

  if (status === "loading" || !session?.user || session.user.role !== "COMMITTEE") {
    return <div>Loading...</div>
  }
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="mb-8 p-6 bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-blue-500/10 rounded-2xl border border-purple-200/20 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Welcome, {session.user.name}
              </h2>
              <p className="text-muted-foreground">Managing committee activities with full transparency</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-purple-600">₹1.5L</div>
              <div className="text-xs text-muted-foreground">Budget Allocated</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-indigo-600">12</div>
              <div className="text-xs text-muted-foreground">Events Planned</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-blue-600">92%</div>
              <div className="text-xs text-muted-foreground">Transparency</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-purple-600">45</div>
              <div className="text-xs text-muted-foreground">Active Members</div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Budget This Year</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹1,50,000</div>
              <p className="text-xs text-muted-foreground">₹80,000 remaining</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Events Planned</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">8 funded, 4 pending</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Transparency Score</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">92%</div>
              <Progress value={92} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">45</div>
              <p className="text-xs text-muted-foreground">+5 this month</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Event Allocations */}
          <Card>
            <CardHeader>
              <CardTitle>Event Allocations</CardTitle>
              <CardDescription>Current and upcoming event funding</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Annual Sports Fest</h4>
                  <p className="text-sm text-gray-600">₹20,000 allocated</p>
                </div>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  ✅ Approved
                </Badge>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Cricket Equipment</h4>
                  <p className="text-sm text-gray-600">₹10,000 requested</p>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  ⏳ Pending
                </Badge>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Basketball Tournament</h4>
                  <p className="text-sm text-gray-600">₹15,000 allocated</p>
                </div>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  ✅ Approved
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Impact & Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Event Timeline</CardTitle>
              <CardDescription>Upcoming and completed events</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <h4 className="font-medium">Annual Sports Fest</h4>
                  <p className="text-sm text-gray-600">Completed - March 2025</p>
                  <div className="flex items-center gap-2 mt-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600">Photos Uploaded ✅</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                  <h4 className="font-medium">Basketball Tournament</h4>
                  <p className="text-sm text-gray-600">Upcoming - April 2025</p>
                  <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Event Plan
                  </Button>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-2 h-2 bg-gray-400 rounded-full mt-2"></div>
                <div>
                  <h4 className="font-medium">Cricket Equipment Purchase</h4>
                  <p className="text-sm text-gray-600">Pending approval</p>
                  <Badge variant="secondary" className="mt-1">
                    Awaiting funds
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your committee activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button className="h-20 flex flex-col gap-2">
                <Calendar className="h-6 w-6" />
                Schedule New Event
              </Button>
              <Button variant="outline" className="h-20 flex flex-col gap-2 bg-transparent">
                <DollarSign className="h-6 w-6" />
                Request Funding
              </Button>
              <Button variant="outline" className="h-20 flex flex-col gap-2 bg-transparent">
                <Upload className="h-6 w-6" />
                Upload Event Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
