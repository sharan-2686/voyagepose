"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { MapPin, MessageCircle, Plus, Settings, LogOut, Leaf } from "lucide-react"
import { ItineraryForm } from "@/components/itinerary/itinerary-form"
import { ItineraryCard } from "@/components/itinerary/itinerary-card"
import { ChatInterface } from "@/components/chat/chat-interface"
import { WeatherWidget } from "@/components/data/weather-widget"
import { CurrencyConverter } from "@/components/data/currency-converter"
import { SustainabilityDashboard } from "@/components/eco/sustainability-dashboard"
import {
  getUserItineraries,
  createItinerary,
  updateItinerary,
  deleteItinerary,
  getItinerary,
  type Itinerary,
} from "@/lib/firestore"

export function Dashboard() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState("itineraries")
  const [showForm, setShowForm] = useState(false)
  const [editingItinerary, setEditingItinerary] = useState<Itinerary | null>(null)
  const [itineraries, setItineraries] = useState<Itinerary[]>([])
  const [loading, setLoading] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      loadItineraries()
    }
  }, [user])

  const loadItineraries = async () => {
    if (!user) return
    setLoading(true)
    try {
      const userItineraries = await getUserItineraries(user.uid)
      setItineraries(userItineraries)
    } catch (error) {
      console.error("Error loading itineraries:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateItinerary = async (itineraryData: Omit<Itinerary, "id" | "userId" | "createdAt" | "updatedAt">) => {
    if (!user) {
      setError("You must be logged in to create an itinerary")
      console.log("[v0] User not authenticated when trying to create itinerary")
      return
    }

    setFormLoading(true)
    setError(null)

    try {
      console.log("[v0] Creating itinerary for user:", user.uid)
      console.log("[v0] Itinerary data:", itineraryData)

      await createItinerary({ ...itineraryData, userId: user.uid })
      console.log("[v0] Itinerary created successfully")

      await loadItineraries()
      setShowForm(false)

      // Show success message briefly
      setSuccessMessage("Itinerary created successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (error) {
      console.error("[v0] Error creating itinerary:", error)
      setError(error instanceof Error ? error.message : "Failed to create itinerary. Please try again.")
    } finally {
      setFormLoading(false)
    }
  }

  const handleUpdateItinerary = async (itineraryData: Omit<Itinerary, "id" | "userId" | "createdAt" | "updatedAt">) => {
    if (!editingItinerary?.id) return
    setFormLoading(true)
    setError(null)

    try {
      console.log("[v0] Updating itinerary:", editingItinerary.id)
      await updateItinerary(editingItinerary.id, itineraryData)
      await loadItineraries()
      setEditingItinerary(null)
      setShowForm(false)

      // Show success message briefly
      setSuccessMessage("Itinerary updated successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (error) {
      console.error("[v0] Error updating itinerary:", error)
      setError(error instanceof Error ? error.message : "Failed to update itinerary. Please try again.")
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteItinerary = async (id: string) => {
    if (!confirm("Are you sure you want to delete this itinerary?")) return
    try {
      await deleteItinerary(id)
      await loadItineraries()
    } catch (error) {
      console.error("Error deleting itinerary:", error)
    }
  }

  const handleEditItinerary = async (id: string) => {
    try {
      const itinerary = await getItinerary(id)
      if (itinerary) {
        setEditingItinerary(itinerary)
        setShowForm(true)
      }
    } catch (error) {
      console.error("Error loading itinerary for editing:", error)
    }
  }

  const handleViewItinerary = (id: string) => {
    // TODO: Implement detailed view
    console.log("View itinerary:", id)
  }

  const handleCancelForm = () => {
    setShowForm(false)
    setEditingItinerary(null)
  }

  const calculateSustainabilityStats = () => {
    const totalTrips = itineraries.length
    let totalEmissions = 0
    let ecoFriendlyChoices = 0

    itineraries.forEach((itinerary) => {
      const flightDistances: { [key: string]: number } = {
        Paris: 6000,
        Tokyo: 11000,
        London: 5500,
        "New York": 8000,
        Sydney: 15000,
        Bangkok: 9000,
      }

      const distance = flightDistances[itinerary.destination] || 5000
      const duration =
        Math.ceil((itinerary.endDate.getTime() - itinerary.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1

      const flightEmissions = distance * 0.255
      const accommodationEmissions = duration * 30
      const activityEmissions = itinerary.days.length * 10

      totalEmissions += flightEmissions + accommodationEmissions + activityEmissions

      // Count eco-friendly choices (simplified logic)
      if (distance < 3000) ecoFriendlyChoices++ // Short-haul flights
      if (duration > 7) ecoFriendlyChoices++ // Longer stays
    })

    return {
      totalTrips,
      totalEmissions,
      treesPlanted: Math.floor(totalEmissions / 100), // Simplified calculation
      ecoFriendlyChoices,
      carbonSaved: ecoFriendlyChoices * 50, // Estimated carbon saved per eco choice
    }
  }

  const sustainabilityStats = calculateSustainabilityStats()

  if (showForm) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
              <p className="text-green-800 text-sm">{successMessage}</p>
            </div>
          )}
          <ItineraryForm
            onSubmit={editingItinerary ? handleUpdateItinerary : handleCreateItinerary}
            onCancel={handleCancelForm}
            initialData={editingItinerary || undefined}
            loading={formLoading}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MapPin className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">VoyagePose</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.displayName || user?.email}</span>
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm">{error}</p>
            <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800 text-sm underline mt-1">
              Dismiss
            </button>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
            <p className="text-green-800 text-sm">{successMessage}</p>
            <button
              onClick={() => setSuccessMessage(null)}
              className="text-green-600 hover:text-green-800 text-sm underline mt-1"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Navigation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant={activeTab === "itineraries" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("itineraries")}
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  My Itineraries
                </Button>
                <Button
                  variant={activeTab === "chat" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("chat")}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  AI Assistant
                </Button>
                <Button
                  variant={activeTab === "sustainability" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("sustainability")}
                >
                  <Leaf className="h-4 w-4 mr-2" />
                  Sustainability
                </Button>
                <Button
                  variant={activeTab === "tools" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("tools")}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Travel Tools
                </Button>
                <Button
                  variant={activeTab === "settings" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("settings")}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === "itineraries" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">My Itineraries</h2>
                  <Button onClick={() => setShowForm(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Itinerary
                  </Button>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : itineraries.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {itineraries.map((itinerary) => (
                      <ItineraryCard
                        key={itinerary.id}
                        itinerary={itinerary}
                        onView={handleViewItinerary}
                        onEdit={handleEditItinerary}
                        onDelete={handleDeleteItinerary}
                      />
                    ))}
                  </div>
                ) : (
                  <Card className="border-dashed border-2 border-gray-300">
                    <CardContent className="flex items-center justify-center h-40">
                      <div className="text-center">
                        <Plus className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500 mb-2">No itineraries yet</p>
                        <Button onClick={() => setShowForm(true)}>Create your first itinerary</Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {activeTab === "chat" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">AI Travel Assistant</h2>
                </div>
                <ChatInterface />
              </div>
            )}

            {activeTab === "sustainability" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Sustainability Dashboard</h2>
                </div>
                <SustainabilityDashboard stats={sustainabilityStats} />
              </div>
            )}

            {activeTab === "tools" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Travel Tools</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <WeatherWidget city="Paris" />
                  <CurrencyConverter />
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <Card>
                <CardHeader>
                  <CardTitle>Settings</CardTitle>
                  <CardDescription>Manage your account and preferences</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium mb-2">Account Information</h3>
                      <p className="text-sm text-gray-600">Email: {user?.email}</p>
                    </div>
                    <div>
                      <h3 className="font-medium mb-2">Preferences</h3>
                      <p className="text-sm text-gray-600">Language, currency, and travel preferences coming soon...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
