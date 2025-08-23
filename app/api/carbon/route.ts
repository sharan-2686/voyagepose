import { type NextRequest, NextResponse } from "next/server"

interface CarbonCalculationRequest {
  transportation: {
    type: "flight" | "train" | "bus" | "car" | "ferry"
    distance: number // in kilometers
    passengers?: number
  }[]
  accommodation: {
    type: "hotel" | "hostel" | "airbnb" | "eco_lodge" | "camping"
    nights: number
    rooms?: number
  }[]
  activities: {
    type: "sightseeing" | "adventure" | "cultural" | "nature" | "shopping"
    count: number
  }[]
}

export async function POST(request: NextRequest) {
  try {
    const data: CarbonCalculationRequest = await request.json()

    // Carbon emission factors (kg CO2 per unit)
    const transportationFactors = {
      flight: 0.255, // kg CO2 per km per passenger
      train: 0.041, // kg CO2 per km per passenger
      bus: 0.089, // kg CO2 per km per passenger
      car: 0.171, // kg CO2 per km (assuming 2 passengers)
      ferry: 0.113, // kg CO2 per km per passenger
    }

    const accommodationFactors = {
      hotel: 30, // kg CO2 per night per room
      hostel: 15, // kg CO2 per night per room
      airbnb: 25, // kg CO2 per night per room
      eco_lodge: 8, // kg CO2 per night per room
      camping: 3, // kg CO2 per night per room
    }

    const activityFactors = {
      sightseeing: 5, // kg CO2 per activity
      adventure: 12, // kg CO2 per activity
      cultural: 3, // kg CO2 per activity
      nature: 2, // kg CO2 per activity
      shopping: 8, // kg CO2 per activity
    }

    // Calculate transportation emissions
    const transportationEmissions = data.transportation.reduce((total, transport) => {
      const factor = transportationFactors[transport.type]
      const passengers = transport.passengers || 1
      return total + transport.distance * factor * passengers
    }, 0)

    // Calculate accommodation emissions
    const accommodationEmissions = data.accommodation.reduce((total, accommodation) => {
      const factor = accommodationFactors[accommodation.type]
      const rooms = accommodation.rooms || 1
      return total + accommodation.nights * factor * rooms
    }, 0)

    // Calculate activity emissions
    const activityEmissions = data.activities.reduce((total, activity) => {
      const factor = activityFactors[activity.type]
      return total + activity.count * factor
    }, 0)

    const totalEmissions = transportationEmissions + accommodationEmissions + activityEmissions

    // Generate eco-friendly recommendations
    const recommendations = []

    if (data.transportation.some((t) => t.type === "flight")) {
      recommendations.push({
        type: "transportation",
        suggestion: "Consider train travel for shorter distances to reduce carbon footprint by up to 80%",
        impact: "High",
      })
    }

    if (data.accommodation.some((a) => a.type === "hotel")) {
      recommendations.push({
        type: "accommodation",
        suggestion: "Choose eco-certified hotels or eco-lodges to reduce accommodation emissions by 60%",
        impact: "Medium",
      })
    }

    recommendations.push({
      type: "offset",
      suggestion: `Offset your ${Math.round(totalEmissions)}kg CO2 emissions by planting ${Math.ceil(
        totalEmissions / 22,
      )} trees`,
      impact: "High",
    })

    return NextResponse.json({
      totalEmissions: Math.round(totalEmissions * 100) / 100,
      breakdown: {
        transportation: Math.round(transportationEmissions * 100) / 100,
        accommodation: Math.round(accommodationEmissions * 100) / 100,
        activities: Math.round(activityEmissions * 100) / 100,
      },
      recommendations,
      offsetCost: Math.round(totalEmissions * 0.02 * 100) / 100, // $0.02 per kg CO2
      treesNeeded: Math.ceil(totalEmissions / 22), // 22kg CO2 per tree per year
    })
  } catch (error) {
    console.error("Carbon calculation error:", error)
    return NextResponse.json({ error: "Failed to calculate carbon footprint" }, { status: 500 })
  }
}
