"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/use-auth"
import { MapPin, MessageCircle, Leaf, Globe } from "lucide-react"

export function LandingPage() {
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleEmailAuth = async (isSignUp: boolean) => {
    setLoading(true)
    try {
      if (isSignUp) {
        await signUp(email, password)
      } else {
        await signIn(email, password)
      }
    } catch (error) {
      console.error("Auth error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleAuth = async () => {
    setLoading(true)
    try {
      await signInWithGoogle()
    } catch (error: any) {
      console.error("Google auth error:", error)

      // Show user-friendly error message
      if (error.message.includes("configuration-not-found")) {
        alert("Google Sign-In is not available right now. Please use email/password authentication or contact support.")
      } else if (error.message.includes("popup")) {
        alert("Please allow popups in your browser and try again.")
      } else {
        alert("Authentication failed. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MapPin className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">VoyagePose</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
              Smart Travel Planning with AI
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              Create personalized itineraries, chat with our AI assistant, and track your carbon footprint. Travel
              smarter with VoyagePose.
            </p>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="flex items-center space-x-3">
                <MessageCircle className="h-6 w-6 text-blue-600" />
                <span className="text-gray-700">AI Chatbot</span>
              </div>
              <div className="flex items-center space-x-3">
                <Leaf className="h-6 w-6 text-green-600" />
                <span className="text-gray-700">Eco-Friendly</span>
              </div>
              <div className="flex items-center space-x-3">
                <Globe className="h-6 w-6 text-purple-600" />
                <span className="text-gray-700">Multilingual</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="h-6 w-6 text-red-600" />
                <span className="text-gray-700">Real-time Data</span>
              </div>
            </div>
          </div>

          {/* Auth Card */}
          <Card className="w-full max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
              <CardDescription>Sign in to start planning your next adventure</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Sign In</TabsTrigger>
                  <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>

                <TabsContent value="signin" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                  </div>
                  <Button onClick={() => handleEmailAuth(false)} disabled={loading} className="w-full">
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </TabsContent>

                <TabsContent value="signup" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                    />
                  </div>
                  <Button onClick={() => handleEmailAuth(true)} disabled={loading} className="w-full">
                    {loading ? "Creating account..." : "Sign Up"}
                  </Button>
                </TabsContent>
              </Tabs>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Button variant="outline" onClick={handleGoogleAuth} disabled={loading} className="w-full bg-transparent">
                Continue with Google
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
