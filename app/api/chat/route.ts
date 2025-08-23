import { streamText } from "ai"
import { xai } from "@ai-sdk/xai"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { messages, userItineraries } = await request.json()

    if (!messages || messages.length === 0) {
      return new Response("Messages are required", { status: 400 })
    }

    // Create context about user's itineraries for better recommendations
    const itineraryContext =
      userItineraries?.length > 0
        ? `\n\nUser's current itineraries: ${userItineraries
            .map(
              (itinerary: any) =>
                `${itinerary.title} (${itinerary.destination}) - ${itinerary.startDate} to ${itinerary.endDate}`,
            )
            .join(", ")}`
        : ""

    const result = streamText({
      model: xai("grok-4"),
      messages: messages,
      system: `You are VoyagePose AI, a helpful travel planning assistant. You specialize in creating personalized itineraries, recommending destinations, activities, restaurants, and providing travel tips. You're knowledgeable about global destinations, local cultures, weather patterns, and sustainable travel practices.

Key capabilities:
- Create detailed day-by-day itineraries
- Recommend activities based on interests and budget
- Provide local insights and cultural tips
- Suggest eco-friendly travel options
- Help with travel logistics and planning

Be conversational, enthusiastic about travel, and provide specific, actionable recommendations.${itineraryContext}`,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("Error generating chat response:", error)
    return new Response("Failed to generate response", { status: 500 })
  }
}
