"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Cloud, Sun, CloudRain, Wind, Droplets } from "lucide-react"

interface WeatherData {
  current: {
    temperature: number
    description: string
    humidity: number
    windSpeed: number
    icon: string
  }
  forecast: Array<{
    date: string
    temperature: { min: number; max: number }
    description: string
    icon: string
  }>
}

interface WeatherWidgetProps {
  city: string
  country?: string
}

export function WeatherWidget({ city, country }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams({ city })
        if (country) params.append("country", country)

        const response = await fetch(`/api/weather?${params}`)
        if (!response.ok) throw new Error("Failed to fetch weather")

        const data = await response.json()
        setWeather(data)
      } catch (err) {
        setError("Failed to load weather data")
        console.error("Weather fetch error:", err)
      } finally {
        setLoading(false)
      }
    }

    if (city) {
      fetchWeather()
    }
  }, [city, country])

  const getWeatherIcon = (iconCode: string) => {
    if (iconCode.includes("01")) return <Sun className="h-6 w-6 text-yellow-500" />
    if (iconCode.includes("02") || iconCode.includes("03")) return <Cloud className="h-6 w-6 text-gray-500" />
    if (iconCode.includes("09") || iconCode.includes("10")) return <CloudRain className="h-6 w-6 text-blue-500" />
    return <Sun className="h-6 w-6 text-yellow-500" />
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Weather in {city}</CardTitle>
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

  if (error || !weather) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Weather in {city}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">{error || "Weather data unavailable"}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Weather in {city}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Weather */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {getWeatherIcon(weather.current.icon)}
            <div>
              <p className="text-2xl font-bold">{weather.current.temperature}°C</p>
              <p className="text-sm text-gray-600 capitalize">{weather.current.description}</p>
            </div>
          </div>
        </div>

        {/* Weather Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <Droplets className="h-4 w-4 text-blue-500" />
            <span>Humidity: {weather.current.humidity}%</span>
          </div>
          <div className="flex items-center space-x-2">
            <Wind className="h-4 w-4 text-gray-500" />
            <span>Wind: {weather.current.windSpeed} km/h</span>
          </div>
        </div>

        {/* 5-Day Forecast */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">5-Day Forecast</h4>
          <div className="space-y-2">
            {weather.forecast.map((day, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <span className="w-16">
                  {index === 0 ? "Today" : new Date(day.date).toLocaleDateString("en", { weekday: "short" })}
                </span>
                <div className="flex items-center space-x-2 flex-1 justify-center">
                  {getWeatherIcon(day.icon)}
                  <span className="capitalize text-xs">{day.description}</span>
                </div>
                <span className="w-16 text-right">
                  {day.temperature.max}°/{day.temperature.min}°
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
