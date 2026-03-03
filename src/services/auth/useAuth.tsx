import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { supabase } from '@/services/auth/authClient'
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
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    if (isAuthBypassed) {
      setUser({
        id: 'dev-bypass-user',
        email: 'dev@localhost',
        user_metadata: { full_name: 'Dev User' },
        app_metadata: {},
      })
      setIsAuthenticated(true)
      setLoading(false)
      return
    }

    if (!supabase) {
      setLoading(false)
      return
    }

    // onAuthStateChange fires INITIAL_SESSION immediately on subscribe,
    // covering the initial load — no separate getSession() call needed.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const sessionUser = session?.user ?? null

        if (sessionUser) {
          setUser(sessionUser)
          setIsAuthenticated(true)
        } else {
          setUser(null)
          setIsAuthenticated(false)
        }

        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
