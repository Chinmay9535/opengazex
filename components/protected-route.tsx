"use client"

import type React from "react"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { UserRole } from "@prisma/client"

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: UserRole[]
  redirectTo?: string
}

export function ProtectedRoute({ children, allowedRoles, redirectTo = "/login" }: ProtectedRouteProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return

    if (!session?.user) {
      router.push(redirectTo)
      return
    }

    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
      // Redirect to appropriate dashboard based on user role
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
        case "SUPER_ADMIN":
          router.push("/dashboard")
          break
        default:
          router.push("/")
      }
      return
    }
  }, [session, status, allowedRoles, redirectTo, router])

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

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return null
  }

  return <>{children}</>
}
