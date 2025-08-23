import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const city = searchParams.get("city")
  const type = searchParams.get("type") || "tourist_attraction"

  if (!city) {
    return NextResponse.json({ error: "City parameter is required" }, { status: 400 })
  }

  try {
    // Mock data for places/attractions since Google Places API requires billing
    const mockPlaces = {
      Paris: [
        {
          name: "Eiffel Tower",
          rating: 4.6,
          type: "landmark",
          address: "Champ de Mars, 5 Avenue Anatole France, 75007 Paris",
        },
        { name: "Louvre Museum", rating: 4.7, type: "museum", address: "Rue de Rivoli, 75001 Paris" },
        {
          name: "Notre-Dame Cathedral",
          rating: 4.5,
          type: "church",
          address: "6 Parvis Notre-Dame - Pl. Jean-Paul II, 75004 Paris",
        },
        { name: "Arc de Triomphe", rating: 4.5, type: "landmark", address: "Pl. Charles de Gaulle, 75008 Paris" },
        { name: "Sacré-Cœur", rating: 4.4, type: "church", address: "35 Rue du Chevalier de la Barre, 75018 Paris" },
      ],
      Tokyo: [
        { name: "Senso-ji Temple", rating: 4.3, type: "temple", address: "2-3-1 Asakusa, Taito City, Tokyo" },
        { name: "Tokyo Skytree", rating: 4.1, type: "landmark", address: "1-1-2 Oshiage, Sumida City, Tokyo" },
        { name: "Meiji Shrine", rating: 4.2, type: "shrine", address: "1-1 Kamiyogacho, Shibuya City, Tokyo" },
        { name: "Tsukiji Outer Market", rating: 4.0, type: "market", address: "4 Chome Tsukiji, Chuo City, Tokyo" },
        { name: "Imperial Palace", rating: 4.1, type: "palace", address: "1-1 Chiyoda, Chiyoda City, Tokyo" },
      ],
      London: [
        { name: "Big Ben", rating: 4.5, type: "landmark", address: "Westminster, London SW1A 0AA" },
        { name: "Tower of London", rating: 4.4, type: "castle", address: "St Katharine's & Wapping, London EC3N 4AB" },
        {
          name: "British Museum",
          rating: 4.7,
          type: "museum",
          address: "Great Russell St, Bloomsbury, London WC1B 3DG",
        },
        {
          name: "London Eye",
          rating: 4.2,
          type: "attraction",
          address: "Riverside Building, County Hall, London SE1 7PB",
        },
        { name: "Buckingham Palace", rating: 4.4, type: "palace", address: "London SW1A 1AA" },
      ],
    }

    const places = mockPlaces[city as keyof typeof mockPlaces] || [
      { name: "Local Attraction 1", rating: 4.2, type: "attraction", address: `${city} City Center` },
      { name: "Historic Site", rating: 4.0, type: "landmark", address: `Historic District, ${city}` },
      { name: "Local Museum", rating: 4.3, type: "museum", address: `Museum Quarter, ${city}` },
    ]

    return NextResponse.json({
      places: places.map((place) => ({
        ...place,
        place_id: `${place.name.toLowerCase().replace(/\s+/g, "_")}_${city.toLowerCase()}`,
        photos: [`/placeholder.svg?height=200&width=300&query=${encodeURIComponent(place.name + " " + city)}`],
      })),
    })
  } catch (error) {
    console.error("Places API error:", error)
    return NextResponse.json({ error: "Failed to fetch places data" }, { status: 500 })
  }
}
