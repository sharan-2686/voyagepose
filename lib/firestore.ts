import { db } from "./firebase"
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore"

export interface Itinerary {
  id?: string
  userId: string
  title: string
  description: string
  destination: string
  startDate: Date
  endDate: Date
  days: ItineraryDay[]
  budget?: number
  carbonFootprint?: number
  createdAt: Date
  updatedAt: Date
}

export interface ItineraryDay {
  day: number
  date: Date
  activities: Activity[]
}

export interface Activity {
  id: string
  time: string
  title: string
  description: string
  location: string
  type: "sightseeing" | "food" | "transport" | "accommodation" | "other"
  cost?: number
  duration?: number
}

// Itinerary CRUD operations
export const createItinerary = async (itinerary: Omit<Itinerary, "id" | "createdAt" | "updatedAt">) => {
  const now = new Date()
  const docRef = await addDoc(collection(db, "itineraries"), {
    ...itinerary,
    startDate: Timestamp.fromDate(itinerary.startDate),
    endDate: Timestamp.fromDate(itinerary.endDate),
    days: itinerary.days.map((day) => ({
      ...day,
      date: Timestamp.fromDate(day.date),
    })),
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  })
  return docRef.id
}

export const getUserItineraries = async (userId: string): Promise<Itinerary[]> => {
  const q = query(collection(db, "itineraries"), where("userId", "==", userId), orderBy("createdAt", "desc"))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      ...data,
      startDate: data.startDate.toDate(),
      endDate: data.endDate.toDate(),
      days: data.days.map((day: any) => ({
        ...day,
        date: day.date.toDate(),
      })),
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate(),
    } as Itinerary
  })
}

export const getItinerary = async (id: string): Promise<Itinerary | null> => {
  const docRef = doc(db, "itineraries", id)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data()
    return {
      id: docSnap.id,
      ...data,
      startDate: data.startDate.toDate(),
      endDate: data.endDate.toDate(),
      days: data.days.map((day: any) => ({
        ...day,
        date: day.date.toDate(),
      })),
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate(),
    } as Itinerary
  }
  return null
}

export const updateItinerary = async (id: string, updates: Partial<Itinerary>) => {
  const docRef = doc(db, "itineraries", id)
  const updateData: any = {
    ...updates,
    updatedAt: Timestamp.fromDate(new Date()),
  }

  if (updates.startDate) {
    updateData.startDate = Timestamp.fromDate(updates.startDate)
  }
  if (updates.endDate) {
    updateData.endDate = Timestamp.fromDate(updates.endDate)
  }
  if (updates.days) {
    updateData.days = updates.days.map((day) => ({
      ...day,
      date: Timestamp.fromDate(day.date),
    }))
  }

  await updateDoc(docRef, updateData)
}

export const deleteItinerary = async (id: string) => {
  const docRef = doc(db, "itineraries", id)
  await deleteDoc(docRef)
}

export const getItineraries = getUserItineraries
