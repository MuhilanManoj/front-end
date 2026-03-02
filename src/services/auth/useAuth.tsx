import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { supabase } from './authClient'
import { isAuthBypassed } from '@/config/env'

interface User {
  id: string
  email?: string
  user_metadata?: Record<string, unknown>
  app_metadata?: Record<string, unknown>
  last_sign_in_at?: string
  created_at?: string
  email_confirmed_at?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  supabase: typeof supabase
}

// Create context with default values
const AuthContext = createContext<AuthContextType | null>(null)

// Auth Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // If auth is bypassed, set authenticated for development
    if (isAuthBypassed) {
      setLoading(false)
      setIsAuthenticated(true)
      return
    }

    if (!supabase) {
      setLoading(false)
      return
    }

    // Set up auth state listener FIRST to catch any auth events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Use the session from the event - this is the most reliable source
        const sessionUser = session?.user || null

        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
          if (sessionUser) {
            setUser(sessionUser)
            setIsAuthenticated(true)
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
          setIsAuthenticated(false)
        }

        setLoading(false)
      }
    )

    // Also load current session immediately (in case we already have a valid session)
    async function loadInitialSession() {
      if (!supabase) return
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUser(session.user)
          setIsAuthenticated(true)
        }
      } catch (error) {
        console.error('Error loading initial session:', error)
      } finally {
        setLoading(false)
      }
    }

    loadInitialSession()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated,
    supabase,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
