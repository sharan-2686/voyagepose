"use client"

import { AuthProvider } from "@/components/auth/auth-provider"
import { Dashboard } from "@/components/dashboard/dashboard"
import { LandingPage } from "@/components/landing/landing-page"
import { useAuth } from "@/hooks/use-auth"

function AppContent() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return user ? <Dashboard /> : <LandingPage />
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
