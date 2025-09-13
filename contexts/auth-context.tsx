"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export type UserRole = "donor" | "college" | "student" | "department" | "committee" | "contractor" | "vendor"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  verified: boolean
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string, role: UserRole) => Promise<boolean>
  register: (email: string, password: string, name: string, role: UserRole) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock users for demo purposes
const mockUsers: User[] = [
  {
    id: "1",
    email: "donor@example.com",
    name: "John Donor",
    role: "donor",
    verified: true,
  },
  {
    id: "2",
    email: "college@example.com",
    name: "State University",
    role: "college",
    verified: true,
  },
  {
    id: "3",
    email: "student@example.com",
    name: "Jane Student",
    role: "student",
    verified: true,
  },
  {
    id: "4",
    email: "department@example.com",
    name: "AIML Department",
    role: "department",
    verified: true,
  },
  {
    id: "5",
    email: "committee@example.com",
    name: "Sports Committee",
    role: "committee",
    verified: true,
  },
  {
    id: "6",
    email: "contractor@example.com",
    name: "XYZ Constructions",
    role: "contractor",
    verified: true,
  },
  {
    id: "7",
    email: "vendor@example.com",
    name: "ABC Suppliers",
    role: "vendor",
    verified: true,
  },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem("transparency-portal-user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Find mock user
    const foundUser = mockUsers.find((u) => u.email === email && u.role === role)

    if (foundUser) {
      setUser(foundUser)
      localStorage.setItem("transparency-portal-user", JSON.stringify(foundUser))
      setIsLoading(false)
      return true
    }

    setIsLoading(false)
    return false
  }

  const register = async (email: string, password: string, name: string, role: UserRole): Promise<boolean> => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Create new user
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      role,
      verified: false,
    }

    setUser(newUser)
    localStorage.setItem("transparency-portal-user", JSON.stringify(newUser))
    setIsLoading(false)
    return true
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("transparency-portal-user")
  }

  return <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
