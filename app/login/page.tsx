"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn, getSession } from "next-auth/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Loader2, Eye, ArrowLeft, Shield, Users } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    if (!email || !password) {
      setError("Please fill in all fields")
      setIsLoading(false)
      return
    }

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false
      })

      if (result?.error) {
        setError("Invalid credentials")
      } else if (result?.ok) {
        // Get session to determine redirect
        const session = await getSession()
        if (session?.user?.role) {
          // Redirect based on user role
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
            case "DEPARTMENT":
              router.push("/dashboard/department")
              break
            case "COMMITTEE":
              router.push("/dashboard/committee")
              break
            case "CONTRACTOR":
              router.push("/dashboard/contractor")
              break
            case "VENDOR":
              router.push("/dashboard/vendor")
              break
            case "SUPER_ADMIN":
              router.push("/dashboard")
              break
            default:
              router.push("/dashboard")
          }
        } else {
          router.push("/dashboard")
        }
      }
    } catch (error) {
      console.error('Login error:', error)
      setError("An error occurred during login")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/10 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="w-full max-w-md relative">
        <Button variant="ghost" size="sm" asChild className="mb-6 text-muted-foreground hover:text-foreground">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        <Card className="backdrop-blur-sm bg-card/80 border-border/50 shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-secondary to-secondary/80 rounded-2xl flex items-center justify-center">
              <Eye className="h-8 w-8 text-white" />
            </div>
            <div>
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-base mt-2">Sign in to your OpenGazeX account</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 bg-background/50 border-border/50 focus:border-secondary transition-colors"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 bg-background/50 border-border/50 focus:border-secondary transition-colors"
                  required
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-secondary to-secondary/80 hover:from-secondary/90 hover:to-secondary/70 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <div className="text-center">
              <p className="text-muted-foreground text-sm">
                Don't have an account?{" "}
                <Link href="/register" className="text-secondary hover:underline font-medium">
                  Register here
                </Link>
              </p>
            </div>

            <div className="bg-gradient-to-r from-secondary/5 to-primary/5 rounded-xl p-4 border border-border/30">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="h-4 w-4 text-secondary" />
                <p className="text-sm font-semibold text-foreground">Test Credentials</p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-1 gap-1">
                  <p className="text-muted-foreground">
                    <span className="font-medium text-secondary">Super Admin:</span> admin@opengazex.com
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-secondary">Donor (KYC):</span> donor1@example.com
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-secondary">Donor (No KYC):</span> donor2@example.com
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-secondary">College Admin:</span> admin@iitd.ac.in
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-secondary">Student:</span> student1@iitd.ac.in
                  </p>
                  <div className="flex items-center gap-1 mt-3 pt-2 border-t border-border/30">
                    <Users className="h-3 w-3 text-secondary" />
                    <p className="text-secondary font-medium">Password: password123</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
