import { supabase } from './authClient'
import { tokenManager } from './tokenManager'

/**
 * Legacy function - use tokenManager.getAccessToken() for new code
 * Kept for backward compatibility
 */
export async function getAuthToken(): Promise<string | null> {
  if (!supabase) return null

  try {
    return await tokenManager.getAccessToken()
  } catch (error) {
    console.error('Error getting auth token:', error)
    return null
  }
}

export async function getCurrentUser() {
  if (!supabase) return null

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error) {
    console.error('Error getting user:', error)
    return null
  }

  return user
}

export async function signOut() {
  if (!supabase) return

  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Error signing out:', error)
    throw error
  }
}