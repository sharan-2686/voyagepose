"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, DollarSign, Edit, Trash2, Eye, Leaf } from "lucide-react"
import { format } from "date-fns"
import type { Itinerary } from "@/lib/firestore"

interface ItineraryCardProps {
  itinerary: Itinerary
  onView: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function ItineraryCard({ itinerary, onView, onEdit, onDelete }: ItineraryCardProps) {
  const duration = Math.ceil((itinerary.endDate.getTime() - itinerary.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1

  const estimateCarbonFootprint = () => {
    const flightDistances: { [key: string]: number } = {
      Paris: 6000,
      Tokyo: 11000,
      London: 5500,
      "New York": 8000,
      Sydney: 15000,
      Bangkok: 9000,
    }

    const distance = flightDistances[itinerary.destination] || 5000
    const flightEmissions = distance * 0.255 // kg CO2 per km
    const accommodationEmissions = duration * 30 // kg CO2 per night
    const activityEmissions = itinerary.days.length * 10 // estimated activity emissions

    return Math.round(flightEmissions + accommodationEmissions + activityEmissions)
  }

  const carbonFootprint = estimateCarbonFootprint()
  const getCarbonBadgeColor = (emissions: number) => {
    if (emissions < 500) return "bg-green-100 text-green-800"
    if (emissions < 1500) return "bg-yellow-100 text-yellow-800"
    return "bg-red-100 text-red-800"
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{itinerary.title}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {itinerary.destination}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary">{duration} days</Badge>
            <Badge className={getCarbonBadgeColor(carbonFootprint)} variant="secondary">
              <Leaf className="h-3 w-3 mr-1" />
              {carbonFootprint}kg CO₂
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground line-clamp-2">{itinerary.description}</p>

          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {format(itinerary.startDate, "MMM d")} - {format(itinerary.endDate, "MMM d, yyyy")}
            </div>
            {itinerary.budget && (
              <div className="flex items-center">
                <DollarSign className="h-4 w-4 mr-1" />${itinerary.budget.toLocaleString()}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-xs text-muted-foreground">Created {format(itinerary.createdAt, "MMM d, yyyy")}</div>
            <div className="flex space-x-1">
              <Button size="sm" variant="ghost" onClick={() => onView(itinerary.id!)}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onEdit(itinerary.id!)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onDelete(itinerary.id!)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
