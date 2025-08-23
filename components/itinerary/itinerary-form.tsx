"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Plus, X, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Itinerary, ItineraryDay, Activity } from "@/lib/firestore"

interface ItineraryFormProps {
  onSubmit: (itinerary: Omit<Itinerary, "id" | "userId" | "createdAt" | "updatedAt">) => void
  onCancel: () => void
  initialData?: Partial<Itinerary>
  loading?: boolean
}

export function ItineraryForm({ onSubmit, onCancel, initialData, loading }: ItineraryFormProps) {
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [destination, setDestination] = useState(initialData?.destination || "")
  const [startDate, setStartDate] = useState<Date | undefined>(initialData?.startDate)
  const [endDate, setEndDate] = useState<Date | undefined>(initialData?.endDate)
  const [budget, setBudget] = useState(initialData?.budget?.toString() || "")
  const [days, setDays] = useState<ItineraryDay[]>(initialData?.days || [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!startDate || !endDate) return

    // Generate days if not provided
    let itineraryDays = days
    if (days.length === 0) {
      const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
      itineraryDays = Array.from({ length: dayCount }, (_, i) => ({
        day: i + 1,
        date: new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000),
        activities: [],
      }))
    }

    const itineraryData: Omit<Itinerary, "id" | "userId" | "createdAt" | "updatedAt"> = {
      title,
      description: description || "",
      destination,
      startDate,
      endDate,
      days: itineraryDays,
    }

    // Only add budget if it has a valid value
    if (budget && budget.trim() !== "") {
      const budgetValue = Number.parseFloat(budget)
      if (!isNaN(budgetValue) && budgetValue > 0) {
        itineraryData.budget = budgetValue
      }
    }

    onSubmit(itineraryData)
  }

  const addActivity = (dayIndex: number) => {
    const newActivity: Activity = {
      id: Date.now().toString(),
      time: "09:00",
      title: "",
      description: "",
      location: "",
      type: "sightseeing",
    }

    const updatedDays = [...days]
    if (!updatedDays[dayIndex]) {
      updatedDays[dayIndex] = {
        day: dayIndex + 1,
        date: new Date(startDate!.getTime() + dayIndex * 24 * 60 * 60 * 1000),
        activities: [],
      }
    }
    updatedDays[dayIndex].activities.push(newActivity)
    setDays(updatedDays)
  }

  const removeActivity = (dayIndex: number, activityIndex: number) => {
    const updatedDays = [...days]
    updatedDays[dayIndex].activities.splice(activityIndex, 1)
    setDays(updatedDays)
  }

  const updateActivity = (dayIndex: number, activityIndex: number, field: keyof Activity, value: string) => {
    const updatedDays = [...days]
    updatedDays[dayIndex].activities[activityIndex] = {
      ...updatedDays[dayIndex].activities[activityIndex],
      [field]: value,
    }
    setDays(updatedDays)
  }

  return (
    <Card className="w-full max-w-4xl mx-auto relative">
      <CardHeader>
        <CardTitle>{initialData?.id ? "Edit Itinerary" : "Create New Itinerary"}</CardTitle>
        <CardDescription>Plan your perfect trip with detailed day-by-day activities</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Trip Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Summer Vacation in Paris"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destination</Label>
              <Input
                id="destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Paris, France"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your trip..."
              rows={3}
            />
          </div>

          {/* Dates and Budget */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget">Budget (Optional)</Label>
              <Input
                id="budget"
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="0"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Day-by-day Activities */}
          {startDate && endDate && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Daily Activities</h3>
                <p className="text-sm text-muted-foreground">
                  {Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1} days
                </p>
              </div>

              {Array.from(
                { length: Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1 },
                (_, dayIndex) => {
                  const dayDate = new Date(startDate.getTime() + dayIndex * 24 * 60 * 60 * 1000)
                  const dayData = days[dayIndex] || { day: dayIndex + 1, date: dayDate, activities: [] }

                  return (
                    <Card key={dayIndex} className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">
                          Day {dayIndex + 1} - {format(dayDate, "EEEE, MMM d")}
                        </h4>
                        <Button type="button" size="sm" onClick={() => addActivity(dayIndex)}>
                          <Plus className="h-4 w-4 mr-1" />
                          Add Activity
                        </Button>
                      </div>

                      <div className="space-y-3">
                        {dayData.activities.map((activity, activityIndex) => (
                          <div key={activity.id} className="grid grid-cols-12 gap-2 items-start">
                            <div className="col-span-2">
                              <Input
                                type="time"
                                value={activity.time}
                                onChange={(e) => updateActivity(dayIndex, activityIndex, "time", e.target.value)}
                              />
                            </div>
                            <div className="col-span-3">
                              <Input
                                placeholder="Activity title"
                                value={activity.title}
                                onChange={(e) => updateActivity(dayIndex, activityIndex, "title", e.target.value)}
                              />
                            </div>
                            <div className="col-span-3">
                              <Input
                                placeholder="Location"
                                value={activity.location}
                                onChange={(e) => updateActivity(dayIndex, activityIndex, "location", e.target.value)}
                              />
                            </div>
                            <div className="col-span-3">
                              <Input
                                placeholder="Description"
                                value={activity.description}
                                onChange={(e) => updateActivity(dayIndex, activityIndex, "description", e.target.value)}
                              />
                            </div>
                            <div className="col-span-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeActivity(dayIndex, activityIndex)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )
                },
              )}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title || !destination || !startDate || !endDate}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : initialData?.id ? (
                "Update Itinerary"
              ) : (
                "Create Itinerary"
              )}
            </Button>
          </div>

          {loading && (
            <div className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-lg">
              <div className="bg-white p-4 rounded-lg shadow-lg flex items-center space-x-3">
                <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                <span className="text-sm font-medium">Saving your itinerary...</span>
              </div>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
