"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Leaf, Recycle, TreePine, Award, TrendingDown } from "lucide-react"

interface SustainabilityStats {
  totalTrips: number
  totalEmissions: number
  treesPlanted: number
  ecoFriendlyChoices: number
  carbonSaved: number
}

interface SustainabilityDashboardProps {
  stats: SustainabilityStats
}

export function SustainabilityDashboard({ stats }: SustainabilityDashboardProps) {
  const getSustainabilityLevel = (emissions: number, trips: number) => {
    const avgEmissions = trips > 0 ? emissions / trips : 0
    if (avgEmissions < 300) return { level: "Eco Champion", color: "bg-green-100 text-green-800", icon: Award }
    if (avgEmissions < 800) return { level: "Conscious Traveler", color: "bg-blue-100 text-blue-800", icon: Leaf }
    return { level: "Getting Started", color: "bg-yellow-100 text-yellow-800", icon: TrendingDown }
  }

  const sustainabilityLevel = getSustainabilityLevel(stats.totalEmissions, stats.totalTrips)
  const IconComponent = sustainabilityLevel.icon

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-green-600" />
            Sustainability Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Sustainability Level */}
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <IconComponent className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <Badge className={sustainabilityLevel.color} variant="secondary">
              {sustainabilityLevel.level}
            </Badge>
            <p className="text-sm text-gray-600 mt-2">Based on your travel patterns and eco-choices</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 border rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{stats.totalTrips}</div>
              <div className="text-xs text-gray-600">Total Trips</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-2xl font-bold text-red-600">{Math.round(stats.totalEmissions)}</div>
              <div className="text-xs text-gray-600">kg CO₂ Total</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.treesPlanted}</div>
              <div className="text-xs text-gray-600">Trees Planted</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.ecoFriendlyChoices}</div>
              <div className="text-xs text-gray-600">Eco Choices</div>
            </div>
          </div>

          {/* Carbon Saved */}
          {stats.carbonSaved > 0 && (
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <TrendingDown className="h-4 w-4 text-green-600" />
                <span className="font-medium text-sm">Carbon Saved</span>
              </div>
              <p className="text-sm text-gray-700">
                You've saved {Math.round(stats.carbonSaved)} kg CO₂ through eco-friendly choices!
              </p>
            </div>
          )}

          {/* Tips */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Sustainability Tips</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <Recycle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Choose trains over flights for distances under 1000km</span>
              </div>
              <div className="flex items-start gap-2">
                <TreePine className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Stay in eco-certified accommodations</span>
              </div>
              <div className="flex items-start gap-2">
                <Leaf className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Offset your carbon footprint by planting trees</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
