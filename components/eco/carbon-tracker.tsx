"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Leaf, Plane, Home, TreePine } from "lucide-react"
import type { Itinerary } from "@/lib/firestore"

interface CarbonData {
  totalEmissions: number
  breakdown: {
    transportation: number
    accommodation: number
    activities: number
  }
  recommendations: Array<{
    type: string
    suggestion: string
    impact: string
  }>
  offsetCost: number
  treesNeeded: number
}

interface CarbonTrackerProps {
  itinerary: Itinerary
}

export function CarbonTracker({ itinerary }: CarbonTrackerProps) {
  const [carbonData, setCarbonData] = useState<CarbonData | null>(null)
  const [loading, setLoading] = useState(false)

  const calculateCarbonFootprint = async () => {
    setLoading(true)
    try {
      // Extract transportation data from itinerary
      const transportation = []

      // Estimate flight distance based on destination (simplified)
      const flightDistances: { [key: string]: number } = {
        Paris: 6000,
        Tokyo: 11000,
        London: 5500,
        "New York": 8000,
        Sydney: 15000,
        Bangkok: 9000,
      }

      const distance = flightDistances[itinerary.destination] || 5000
      transportation.push({
        type: "flight" as const,
        distance: distance,
        passengers: 1,
      })

      // Extract accommodation data
      const nights = Math.ceil(
        (new Date(itinerary.endDate).getTime() - new Date(itinerary.startDate).getTime()) / (1000 * 60 * 60 * 24),
      )

      const accommodation = [
        {
          type: "hotel" as const,
          nights: nights,
          rooms: 1,
        },
      ]

      // Extract activities data
      const totalActivities = itinerary.days.reduce((total, day) => total + day.activities.length, 0)
      const activities = [
        {
          type: "sightseeing" as const,
          count: Math.max(1, Math.floor(totalActivities * 0.6)),
        },
        {
          type: "cultural" as const,
          count: Math.max(1, Math.floor(totalActivities * 0.4)),
        },
      ]

      const response = await fetch("/api/carbon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transportation,
          accommodation,
          activities,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setCarbonData(data)
      }
    } catch (error) {
      console.error("Carbon calculation error:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    calculateCarbonFootprint()
  }, [itinerary])

  const getImpactColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getImpactLevel = (emissions: number) => {
    if (emissions < 500) return { level: "Low", color: "text-green-600" }
    if (emissions < 1500) return { level: "Medium", color: "text-yellow-600" }
    return { level: "High", color: "text-red-600" }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-green-600" />
            Carbon Footprint
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!carbonData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-green-600" />
            Carbon Footprint
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Unable to calculate carbon footprint</p>
        </CardContent>
      </Card>
    )
  }

  const impactLevel = getImpactLevel(carbonData.totalEmissions)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-green-600" />
            Carbon Footprint Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Total Emissions */}
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-3xl font-bold text-gray-900">{carbonData.totalEmissions}</div>
            <div className="text-sm text-gray-600">kg CO₂ equivalent</div>
            <Badge className={`mt-2 ${impactLevel.color}`} variant="outline">
              {impactLevel.level} Impact
            </Badge>
          </div>

          {/* Breakdown */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Emissions Breakdown</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Plane className="h-4 w-4 text-blue-500" />
                  <span>Transportation</span>
                </div>
                <span className="font-medium">{carbonData.breakdown.transportation} kg CO₂</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Home className="h-4 w-4 text-orange-500" />
                  <span>Accommodation</span>
                </div>
                <span className="font-medium">{carbonData.breakdown.accommodation} kg CO₂</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-green-500" />
                  <span>Activities</span>
                </div>
                <span className="font-medium">{carbonData.breakdown.activities} kg CO₂</span>
              </div>
            </div>
          </div>

          {/* Offset Information */}
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TreePine className="h-4 w-4 text-green-600" />
              <span className="font-medium text-sm">Carbon Offset</span>
            </div>
            <p className="text-sm text-gray-700">Plant {carbonData.treesNeeded} trees to offset your emissions</p>
            <p className="text-xs text-gray-600 mt-1">Estimated cost: ${carbonData.offsetCost}</p>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Eco-Friendly Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {carbonData.recommendations.map((rec, index) => (
            <div key={index} className="p-3 border rounded-lg">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm flex-1">{rec.suggestion}</p>
                <Badge className={getImpactColor(rec.impact)} variant="secondary">
                  {rec.impact}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
