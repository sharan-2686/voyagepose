"use client"

import { useAuthContext } from "@/components/auth/auth-provider"
import { auth } from "@/lib/firebase"
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
} from "firebase/auth"

export function useAuth() {
  const { user, loading } = useAuthContext()

  const signIn = async (email: string, password: string) => {
    return await signInWithEmailAndPassword(auth, email, password)
  }

  const signUp = async (email: string, password: string) => {
    return await createUserWithEmailAndPassword(auth, email, password)
  }

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider()
      provider.addScope("email")
      provider.addScope("profile")

      // Add custom parameters to ensure proper configuration
      provider.setCustomParameters({
        prompt: "select_account",
      })

      return await signInWithPopup(auth, provider)
    } catch (error: any) {
      console.error("[v0] Google auth error details:", error)

      // Provide more helpful error messages
      if (error.code === "auth/configuration-not-found") {
        throw new Error(
          "Google authentication is not properly configured. Please check your Firebase project settings.",
        )
      } else if (error.code === "auth/popup-blocked") {
        throw new Error("Popup was blocked by the browser. Please allow popups and try again.")
      } else if (error.code === "auth/popup-closed-by-user") {
        throw new Error("Authentication was cancelled.")
      }

      throw error
    }
  }

  const signOut = async () => {
    return await firebaseSignOut(auth)
  }

  return {
    user,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
  }
}
