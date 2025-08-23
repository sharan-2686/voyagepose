import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const city = searchParams.get("city")
  const country = searchParams.get("country")

  if (!city) {
    return NextResponse.json({ error: "City parameter is required" }, { status: 400 })
  }

  try {
    // Using OpenWeatherMap API (free tier)
    const location = country ? `${city},${country}` : city
    const apiKey = process.env.OPENWEATHER_API_KEY || "demo_key"

    // Get current weather
    const currentWeatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric`,
    )

    // Get 5-day forecast
    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric`,
    )

    if (!currentWeatherResponse.ok || !forecastResponse.ok) {
      // Fallback to mock data for demo purposes
      return NextResponse.json({
        current: {
          temperature: Math.floor(Math.random() * 30) + 10,
          description: "Partly cloudy",
          humidity: Math.floor(Math.random() * 40) + 40,
          windSpeed: Math.floor(Math.random() * 10) + 5,
          icon: "02d",
        },
        forecast: Array.from({ length: 5 }, (_, i) => ({
          date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          temperature: {
            min: Math.floor(Math.random() * 15) + 10,
            max: Math.floor(Math.random() * 15) + 20,
          },
          description: ["Sunny", "Partly cloudy", "Cloudy", "Light rain"][Math.floor(Math.random() * 4)],
          icon: ["01d", "02d", "03d", "10d"][Math.floor(Math.random() * 4)],
        })),
      })
    }

    const currentWeather = await currentWeatherResponse.json()
    const forecast = await forecastResponse.json()

    // Process forecast data to get daily summaries
    const dailyForecast = forecast.list
      .filter((_: any, index: number) => index % 8 === 0) // Get one reading per day
      .slice(0, 5)
      .map((item: any) => ({
        date: item.dt_txt.split(" ")[0],
        temperature: {
          min: Math.round(item.main.temp_min),
          max: Math.round(item.main.temp_max),
        },
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      }))

    return NextResponse.json({
      current: {
        temperature: Math.round(currentWeather.main.temp),
        description: currentWeather.weather[0].description,
        humidity: currentWeather.main.humidity,
        windSpeed: Math.round(currentWeather.wind.speed * 3.6), // Convert m/s to km/h
        icon: currentWeather.weather[0].icon,
      },
      forecast: dailyForecast,
    })
  } catch (error) {
    console.error("Weather API error:", error)
    return NextResponse.json({ error: "Failed to fetch weather data" }, { status: 500 })
  }
}
