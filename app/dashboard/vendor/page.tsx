"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Package, DollarSign, Truck, CheckCircle, ToggleLeft, ToggleRight, ShoppingCart } from "lucide-react"
import DashboardLayout from "@/components/dashboard-layout"

export default function VendorDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  useEffect(() => {
    if (status === "loading") return
    
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (session.user.role !== "VENDOR") {
      router.push("/")
      return
    }
  }, [session, status, router])

  const [orderStatuses, setOrderStatuses] = useState({
    "123": "delivered",
    "124": "pending",
    "125": "delivered",
  })

  const toggleOrderStatus = (orderId: string) => {
    setOrderStatuses((prev) => ({
      ...prev,
      [orderId]: prev[orderId] === "delivered" ? "pending" : "delivered",
    }))
  }

  if (status === "loading" || !session?.user || session.user.role !== "VENDOR") {
    return <div>Loading...</div>
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="mb-8 p-6 bg-gradient-to-r from-cyan-500/10 via-teal-500/10 to-green-500/10 rounded-2xl border border-cyan-200/20 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-xl">
              <ShoppingCart className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-teal-600 bg-clip-text text-transparent">
                Welcome, {session.user.name}
              </h2>
              <p className="text-muted-foreground">Delivering quality supplies with complete transparency</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-cyan-600">156</div>
              <div className="text-xs text-muted-foreground">Orders Fulfilled</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-teal-600">₹25.5L</div>
              <div className="text-xs text-muted-foreground">Total Payments</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-green-600">8</div>
              <div className="text-xs text-muted-foreground">Pending Orders</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg backdrop-blur-sm">
              <div className="text-lg font-bold text-cyan-600">12</div>
              <div className="text-xs text-muted-foreground">Active Colleges</div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Orders Fulfilled</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156</div>
              <p className="text-xs text-muted-foreground">+12 this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹25,50,000</div>
              <p className="text-xs text-muted-foreground">₹3.5L pending</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Deliveries</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">2 urgent</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Colleges</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">Serving institutions</p>
            </CardContent>
          </Card>
        </div>

        {/* Orders Ledger */}
        <Card>
          <CardHeader>
            <CardTitle>Orders Ledger</CardTitle>
            <CardDescription>Track all supply orders and their delivery status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Order ID</th>
                    <th className="text-left p-2">Item</th>
                    <th className="text-left p-2">Amount</th>
                    <th className="text-left p-2">College</th>
                    <th className="text-left p-2">Order Date</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Quick Toggle</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-2">#123</td>
                    <td className="p-2">20 Laptops</td>
                    <td className="p-2">₹10,00,000</td>
                    <td className="p-2">College B</td>
                    <td className="p-2">15-08-25</td>
                    <td className="p-2">
                      <Badge
                        variant="default"
                        className={
                          orderStatuses["123"] === "delivered"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {orderStatuses["123"] === "delivered" ? "✅ Delivered" : "⏳ Pending"}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Button variant="ghost" size="sm" onClick={() => toggleOrderStatus("123")} className="p-1">
                        {orderStatuses["123"] === "delivered" ? (
                          <ToggleRight className="h-5 w-5 text-green-600" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </Button>
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-2">#124</td>
                    <td className="p-2">Lab Kits</td>
                    <td className="p-2">₹50,000</td>
                    <td className="p-2">College A</td>
                    <td className="p-2">22-08-25</td>
                    <td className="p-2">
                      <Badge
                        variant="default"
                        className={
                          orderStatuses["124"] === "delivered"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {orderStatuses["124"] === "delivered" ? "✅ Delivered" : "⏳ Pending"}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Button variant="ghost" size="sm" onClick={() => toggleOrderStatus("124")} className="p-1">
                        {orderStatuses["124"] === "delivered" ? (
                          <ToggleRight className="h-5 w-5 text-green-600" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </Button>
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-2">#125</td>
                    <td className="p-2">Office Furniture</td>
                    <td className="p-2">₹2,50,000</td>
                    <td className="p-2">College C</td>
                    <td className="p-2">05-09-25</td>
                    <td className="p-2">
                      <Badge
                        variant="default"
                        className={
                          orderStatuses["125"] === "delivered"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {orderStatuses["125"] === "delivered" ? "✅ Delivered" : "⏳ Pending"}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Button variant="ghost" size="sm" onClick={() => toggleOrderStatus("125")} className="p-1">
                        {orderStatuses["125"] === "delivered" ? (
                          <ToggleRight className="h-5 w-5 text-green-600" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions & Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Delivery Analytics</CardTitle>
              <CardDescription>Track your delivery performance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">On-time Delivery Rate</span>
                <span className="text-2xl font-bold text-green-600">94%</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Delivery Time</span>
                <span className="text-2xl font-bold">3.2 days</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Customer Satisfaction</span>
                <span className="text-2xl font-bold text-green-600">4.8/5</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Repeat Orders</span>
                <span className="text-2xl font-bold">78%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest order updates and notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Order #123 delivered successfully</p>
                  <p className="text-xs text-gray-600">College B - 20 Laptops</p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">New order received</p>
                  <p className="text-xs text-gray-600">College D - Chemistry Equipment</p>
                  <p className="text-xs text-gray-500">4 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Payment pending</p>
                  <p className="text-xs text-gray-600">College A - Lab Kits (₹50,000)</p>
                  <p className="text-xs text-gray-500">1 day ago</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
