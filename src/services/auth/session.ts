import { supabase } from '@/services/auth/authClient'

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
  const clearLocalSession = () => {
    Object.keys(localStorage)
      .filter(k => k.startsWith('sb-') || k.includes('supabase'))
      .forEach(k => localStorage.removeItem(k))
  }

  if (!supabase) {
    clearLocalSession()
    return
  }

  try {
    await supabase.auth.signOut()
  } catch (error) {
    console.error('Error signing out from Supabase:', error)
    // Still clear local session — user should not be stuck logged in
  } finally {
    clearLocalSession()
  }
}
