"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function DashboardRedirect() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push("/login")
      return
    }

    // Redirect to appropriate dashboard based on role
    switch (session.user.role) {
      case "DONOR":
        router.push("/dashboard/donor")
        break
      case "COLLEGE_ADMIN":
        router.push("/dashboard/college")
        break
      case "STUDENT":
        router.push("/dashboard/student")
        break
      case "COMMITTEE":
        router.push("/dashboard/committee")
        break
      case "CONTRACTOR":
        router.push("/dashboard/contractor")
        break
      case "DEPARTMENT":
        router.push("/dashboard/department")
        break
      case "VENDOR":
        router.push("/dashboard/vendor")
        break
      case "SUPER_ADMIN":
        // Super admin stays on main dashboard
        break
      default:
        router.push("/")
    }
  }, [session, status, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session?.user) {
    return null
  }

  // Show dashboard for super admin
  if (session.user.role === "SUPER_ADMIN") {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Super Admin Dashboard</h1>
            <p className="text-gray-600">Welcome, {session.user.name}!</p>
            <p className="text-sm text-gray-500 mt-2">Role: {session.user.role}</p>
          </div>
        </div>
      </div>
    )
  }

  return null
}
