"use client"

import { useState, useEffect } from "react"

interface User {
  email: string
  firstName?: string
  lastName?: string
  organization?: string
  hasKYC: boolean
}

const getUserData = (email: string) => {
  const userData = localStorage.getItem(`user_${email}`)
  return userData ? JSON.parse(userData) : null
}

const saveUserData = (email: string, data: any) => {
  localStorage.setItem(`user_${email}`, JSON.stringify(data))
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check authentication status on mount
    const checkAuth = () => {
      const isAuthenticated = localStorage.getItem("isAuthenticated") === "true"
      const userEmail = localStorage.getItem("userEmail")

      if (isAuthenticated && userEmail) {
        const userData = getUserData(userEmail)
        if (userData) {
          setUser(userData)
        } else {
          // Fallback for existing users
          const userKYC = localStorage.getItem("userKYC") === "true"
          setUser({
            email: userEmail,
            hasKYC: userKYC,
          })
        }
      }
      setIsLoading(false)
    }

    checkAuth()
  }, [])

  const login = (email: string, password: string) => {
    const userData = getUserData(email)

    // Check if user exists and password matches
    if (userData && userData.password === password) {
      localStorage.setItem("isAuthenticated", "true")
      localStorage.setItem("userEmail", email)

      // Don't store password in user state
      const { password: _, ...userWithoutPassword } = userData
      setUser(userWithoutPassword)
      return true
    }

    // Fallback for hardcoded admin account
    if (email === "admin@example.com" && password === "password") {
      const adminUser = {
        email,
        firstName: "Admin",
        lastName: "User",
        organization: "System",
        hasKYC: true,
      }
      localStorage.setItem("isAuthenticated", "true")
      localStorage.setItem("userEmail", email)
      setUser(adminUser)
      return true
    }

    return false
  }

  const register = (userData: any) => {
    const { email, password, ...userInfo } = userData
    const fullUserData = {
      ...userInfo,
      email,
      password,
      hasKYC: false,
    }

    saveUserData(email, fullUserData)
    localStorage.setItem("isAuthenticated", "true")
    localStorage.setItem("userEmail", email)

    // Don't store password in user state
    const { password: _, ...userWithoutPassword } = fullUserData
    setUser(userWithoutPassword)
  }

  const logout = () => {
    localStorage.removeItem("isAuthenticated")
    localStorage.removeItem("userEmail")
    setUser(null)
  }

  const updateKYC = (status: boolean) => {
    if (user) {
      const updatedUser = { ...user, hasKYC: status }
      setUser(updatedUser)
      saveUserData(user.email, { ...updatedUser, password: getUserData(user.email)?.password })
    }
  }

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateKYC,
  }
}
