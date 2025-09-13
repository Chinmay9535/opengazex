"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Building, DollarSign, CheckCircle, Clock, Upload, FileText, HardHat } from "lucide-react"
import DashboardLayout from "@/components/dashboard-layout"

export default function ContractorDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (session.user.role !== "CONTRACTOR") {
      router.push("/")
      return
    }
  }, [session, status, router])

  if (status === "loading" || !session?.user || session.user.role !== "CONTRACTOR") {
    return <div>Loading...</div>
  }
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="mb-8 p-6 bg-gradient-to-r from-orange-500/10 via-red-500/10 to-pink-500/10 rounded-2xl border border-orange-200/20 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl">
              <HardHat className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Welcome, {session.user.name}
              </h2>
              <p className="text-muted-foreground">Building the future with transparency and quality</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-orange-600">8</div>
              <div className="text-xs text-muted-foreground">Projects Assigned</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-red-600">₹45L</div>
              <div className="text-xs text-muted-foreground">Total Value</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-pink-600">5</div>
              <div className="text-xs text-muted-foreground">Completed</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-orange-600">3</div>
              <div className="text-xs text-muted-foreground">Ongoing</div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Projects Assigned</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">3 active, 5 completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹45,00,000</div>
              <p className="text-xs text-muted-foreground">₹15L pending payment</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Projects</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">5</div>
              <p className="text-xs text-muted-foreground">100% completion rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ongoing Projects</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-muted-foreground">On schedule</p>
            </CardContent>
          </Card>
        </div>

        {/* Projects Table */}
        <Card>
          <CardHeader>
            <CardTitle>Project Portfolio</CardTitle>
            <CardDescription>Track all assigned construction projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Project</th>
                    <th className="text-left p-2">Amount</th>
                    <th className="text-left p-2">College</th>
                    <th className="text-left p-2">Start Date</th>
                    <th className="text-left p-2">End Date</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-2">Lab Construction</td>
                    <td className="p-2">₹5,00,000</td>
                    <td className="p-2">College A</td>
                    <td className="p-2">01-07-25</td>
                    <td className="p-2">01-09-25</td>
                    <td className="p-2">
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        ✅ Completed
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        View Invoice
                      </Button>
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-2">Library Renovation</td>
                    <td className="p-2">₹8,00,000</td>
                    <td className="p-2">College B</td>
                    <td className="p-2">15-08-25</td>
                    <td className="p-2">15-11-25</td>
                    <td className="p-2">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        🔄 In Progress
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-1" />
                        Upload Progress
                      </Button>
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-2">Hostel Block</td>
                    <td className="p-2">₹12,00,000</td>
                    <td className="p-2">College C</td>
                    <td className="p-2">01-09-25</td>
                    <td className="p-2">01-03-26</td>
                    <td className="p-2">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        🔄 In Progress
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-1" />
                        Upload Progress
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Document Upload</CardTitle>
              <CardDescription>Upload project completion proofs and invoices</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">Upload Project Documents</h3>
                <p className="text-gray-600 mb-4">Upload invoices, completion certificates, and progress photos</p>
                <Button>
                  <Upload className="h-4 w-4 mr-2" />
                  Choose Files
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Status</CardTitle>
              <CardDescription>Track payment status for completed projects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">Lab Construction</p>
                  <p className="text-sm text-gray-600">₹5,00,000</p>
                </div>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  Paid
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">Canteen Renovation</p>
                  <p className="text-sm text-gray-600">₹3,50,000</p>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  Pending
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">Sports Complex</p>
                  <p className="text-sm text-gray-600">₹7,50,000</p>
                </div>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  Paid
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
