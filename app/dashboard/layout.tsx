// src/app/dashboard/layout.tsx
"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/stores"
import { Sidebar } from "@/components/dashboard/sidebar"
import { SubscriptionGate } from "@/components/dashboard/subscription-gate"
import { Loader2 } from "lucide-react"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { isAuthenticated, token } = useAuthStore()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Wait a tick for Zustand persist to rehydrate from localStorage
    const checkAuth = () => {
      const storeState = useAuthStore.getState()
      const storedToken = typeof window !== 'undefined'
        ? localStorage.getItem('authToken')
        : null

      const hasAuth = storeState.isAuthenticated || !!storeState.token || !!storedToken

      if (!hasAuth) {
        router.push("/login")
      } else {
        // If we have a stored token but store isn't authenticated yet,
        // sync the store state
        if (storedToken && !storeState.isAuthenticated) {
          useAuthStore.setState({ token: storedToken, isAuthenticated: true })
        }
        setIsChecking(false)
      }
    }

    // Use a small delay to allow Zustand persist to rehydrate
    const timer = setTimeout(checkAuth, 50)
    return () => clearTimeout(timer)
  }, [isAuthenticated, token, router])

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <SubscriptionGate>{children}</SubscriptionGate>
      </main>
    </div>
  )
}