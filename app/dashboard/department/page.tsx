"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { DollarSign, FileText, CheckCircle, Clock, Plus, GraduationCap } from "lucide-react"
import DashboardLayout from "@/components/dashboard-layout"

const spendingData = [
  { name: "Lab Equipment", value: 45, color: "#3b82f6" },
  { name: "Events", value: 30, color: "#10b981" },
  { name: "Workshops", value: 25, color: "#f59e0b" },
]

const monthlyData = [
  { month: "Jan", allocated: 80000, spent: 75000 },
  { month: "Feb", allocated: 60000, spent: 55000 },
  { month: "Mar", allocated: 90000, spent: 85000 },
  { month: "Apr", allocated: 70000, spent: 68000 },
]

export default function DepartmentDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (session.user.role !== "DEPARTMENT") {
      router.push("/")
      return
    }
  }, [session, status, router])

  if (status === "loading" || !session?.user || session.user.role !== "DEPARTMENT") {
    return <div>Loading...</div>
  }
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="mb-8 p-6 bg-gradient-to-r from-green-500/10 via-blue-500/10 to-purple-500/10 rounded-2xl border border-green-200/20 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Welcome, {session.user.name}
              </h2>
              <p className="text-muted-foreground">Managing departmental funds with complete transparency</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-green-600">₹3L</div>
              <div className="text-xs text-muted-foreground">Total Allocated</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-blue-600">24</div>
              <div className="text-xs text-muted-foreground">Total Requests</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-purple-600">18</div>
              <div className="text-xs text-muted-foreground">Approved</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-green-600">6</div>
              <div className="text-xs text-muted-foreground">Pending</div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Funds Allocated</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹3,00,000</div>
              <p className="text-xs text-muted-foreground">+12% from last quarter</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24</div>
              <p className="text-xs text-muted-foreground">8 this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved Requests</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">18</div>
              <p className="text-xs text-muted-foreground">75% approval rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">6</div>
              <p className="text-xs text-muted-foreground">Awaiting approval</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Allocations Table */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Allocations</CardTitle>
                <CardDescription>Track your department's fund allocations and their status</CardDescription>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Request New Allocation
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Date</th>
                      <th className="text-left p-2">Purpose</th>
                      <th className="text-left p-2">Requested</th>
                      <th className="text-left p-2">Approved</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Donor Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-2">05-09-2025</td>
                      <td className="p-2">Lab Upgrade</td>
                      <td className="p-2">₹50,000</td>
                      <td className="p-2">₹50,000</td>
                      <td className="p-2">
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          ✅ Approved
                        </Badge>
                      </td>
                      <td className="p-2">CSR Trust</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2">28-08-2025</td>
                      <td className="p-2">Workshop Equipment</td>
                      <td className="p-2">₹30,000</td>
                      <td className="p-2">₹25,000</td>
                      <td className="p-2">
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          ✅ Approved
                        </Badge>
                      </td>
                      <td className="p-2">Alumni Fund</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2">15-08-2025</td>
                      <td className="p-2">Conference Participation</td>
                      <td className="p-2">₹40,000</td>
                      <td className="p-2">-</td>
                      <td className="p-2">
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                          ⏳ Pending
                        </Badge>
                      </td>
                      <td className="p-2">Government Grant</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Spending Categories Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Spending Categories</CardTitle>
              <CardDescription>Distribution of department expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={spendingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {spendingData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-4">
                {spendingData.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Monthly Allocation vs Spending */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Overview</CardTitle>
              <CardDescription>Allocated vs actual spending</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="allocated" fill="#3b82f6" name="Allocated" />
                  <Bar dataKey="spent" fill="#10b981" name="Spent" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
