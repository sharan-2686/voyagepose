"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/use-auth"
import { MapPin, MessageCircle, Leaf, Globe, AlertCircle } from "lucide-react"

export function LandingPage() {
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null)
  const [emailAuthError, setEmailAuthError] = useState<string | null>(null)
  const [showGoogleAuth, setShowGoogleAuth] = useState(true)

  const handleEmailAuth = async (isSignUp: boolean) => {
    setLoading(true)
    setEmailAuthError(null)
    try {
      if (isSignUp) {
        await signUp(email, password)
      } else {
        await signIn(email, password)
      }
    } catch (error: any) {
      console.error("Auth error:", error)

      if (error.code === "auth/operation-not-allowed") {
        setEmailAuthError("Email/password authentication is not enabled. Please check Firebase Console configuration.")
      } else if (error.code === "auth/weak-password") {
        setEmailAuthError("Password should be at least 6 characters long.")
      } else if (error.code === "auth/email-already-in-use") {
        setEmailAuthError("An account with this email already exists. Try signing in instead.")
      } else if (error.code === "auth/invalid-email") {
        setEmailAuthError("Please enter a valid email address.")
      } else if (error.code === "auth/user-not-found") {
        setEmailAuthError("No account found with this email. Try signing up instead.")
      } else if (error.code === "auth/wrong-password") {
        setEmailAuthError("Incorrect password. Please try again.")
      } else if (error.code === "auth/invalid-credential") {
        if (isSignUp) {
          setEmailAuthError("Unable to create account. Please check your email and password.")
        } else {
          setEmailAuthError(
            "Invalid email or password. Please check your credentials and try again, or sign up if you don't have an account.",
          )
        }
      } else {
        setEmailAuthError("Authentication failed. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleAuth = async () => {
    setLoading(true)
    setGoogleAuthError(null)

    try {
      await signInWithGoogle()
    } catch (error: any) {
      console.log("[v0] Google auth error details:", error)

      if (error.code === "auth/unauthorized-domain") {
        setGoogleAuthError("This domain is not authorized for Google Sign-In. Please add it to Firebase Console.")
      } else if (
        error.message.includes("configuration-not-found") ||
        error.message.includes("not properly configured")
      ) {
        setGoogleAuthError("Google Sign-In is not configured. Please use email/password authentication.")
        setShowGoogleAuth(false)
      } else if (error.message.includes("popup")) {
        setGoogleAuthError("Please allow popups in your browser and try again.")
      } else if (error.message.includes("cancelled")) {
        setGoogleAuthError("Sign-in was cancelled. Please try again.")
      } else {
        setGoogleAuthError("Google Sign-In failed. Please try email/password authentication.")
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
              {emailAuthError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-red-800">
                      <p className="font-medium">Authentication Error</p>
                      <p className="mt-1">{emailAuthError}</p>
                      {emailAuthError.includes("not enabled") && (
                        <div className="mt-2 text-xs space-y-1">
                          <p className="font-medium">To enable Email/Password authentication:</p>
                          <ol className="list-decimal list-inside space-y-1 ml-2">
                            <li>Go to Firebase Console</li>
                            <li>Navigate to Authentication → Sign-in method</li>
                            <li>Enable Email/Password provider</li>
                            <li>Click Save</li>
                          </ol>
                          <p className="mt-2">
                            <a
                              href="https://console.firebase.google.com"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline"
                            >
                              Open Firebase Console →
                            </a>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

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

              {showGoogleAuth && (
                <>
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">Or</span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    onClick={handleGoogleAuth}
                    disabled={loading}
                    className="w-full bg-transparent"
                  >
                    Continue with Google
                  </Button>
                </>
              )}

              {googleAuthError && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-medium">Authentication Notice</p>
                      <p className="mt-1">{googleAuthError}</p>
                      {!showGoogleAuth && (
                        <div className="mt-2 text-xs space-y-1">
                          <p className="font-medium">To enable Google Sign-In:</p>
                          <ol className="list-decimal list-inside space-y-1 ml-2">
                            <li>Go to Firebase Console</li>
                            <li>Navigate to Authentication → Sign-in method</li>
                            <li>Enable Google provider</li>
                            <li>Add your domain to authorized domains</li>
                          </ol>
                          <p className="mt-2">
                            <a
                              href="https://console.firebase.google.com"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline"
                            >
                              Open Firebase Console →
                            </a>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
