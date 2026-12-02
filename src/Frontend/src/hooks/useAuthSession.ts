import { useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'
import { auth } from '../services/firebase'

interface DemoUser {
  uid: 'demo'
  email: string
  displayName: string
  isDemo: true
}

export type AuthSessionUser = User | DemoUser

export function useAuthSession() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [demoUser, setDemoUser] = useState<DemoUser | null>(null)
  const [loading, setLoading] = useState(auth !== null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!auth) return

    return onAuthStateChanged(
      auth,
      (nextUser) => {
        setFirebaseUser(nextUser)
        setDemoUser(null)
        setError(null)
        setLoading(false)
      },
      (authError) => {
        setError(authError)
        setLoading(false)
      },
    )
  }, [])

  const startDemoSession = (email = 'demo@datavision.energy') => {
    setError(null)
    setDemoUser({
      uid: 'demo',
      email,
      displayName: 'Usuario de demostración',
      isDemo: true,
    })
  }

  const signOut = async () => {
    if (auth && firebaseUser) {
      await firebaseSignOut(auth)
    }
    setDemoUser(null)
  }

  return {
    user: demoUser ?? firebaseUser,
    loading,
    error,
    isDemoMode: auth === null,
    isAuthenticated: demoUser !== null || firebaseUser !== null,
    startDemoSession,
    signOut,
  }
}
