import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

const PROFILE_TIMEOUT_MS = 12_000

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Profile request timed out')), ms)
    ),
  ])
}

export const useAuthStore = create((set, get) => ({
  session: null,
  profile: null,
  loading: true,
  profileLoading: false,
  theme: typeof localStorage !== 'undefined' ? localStorage.getItem('admin-theme') || 'dark' : 'dark',

  setTheme: (theme) => {
    localStorage.setItem('admin-theme', theme)
    set({ theme })
  },

  /** Returns cleanup to unsubscribe auth listener (call from useEffect). */
  initAuth: async () => {
    if (!isSupabaseConfigured || !supabase) {
      set({ session: null, profile: null, loading: false, profileLoading: false })
      return () => {}
    }

    const {
      data: { session },
    } = await supabase.auth.getSession()
    set({ session })
    if (session?.user) {
      await get().refreshProfile()
    } else {
      set({ profile: null, profileLoading: false })
    }
    set({ loading: false })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      set({ session })
      if (!session?.user) {
        set({ profile: null, profileLoading: false })
        return
      }
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
        await get().refreshProfile()
      }
    })

    return () => subscription.unsubscribe()
  },

  refreshProfile: async () => {
    if (!supabase) return
    const uid = get().session?.user?.id
    if (!uid) {
      set({ profile: null, profileLoading: false })
      return
    }

    set({ profileLoading: true })
    try {
      await withTimeout(supabase.rpc('ensure_own_profile'), PROFILE_TIMEOUT_MS)
    } catch {
      // RPC may be missing until migration is applied; profile select still runs.
    }

    try {
      const { data, error } = await withTimeout(
        supabase.from('profiles').select('id, full_name, role').eq('id', uid).maybeSingle(),
        PROFILE_TIMEOUT_MS
      )
      if (error) set({ profile: null })
      else set({ profile: data })
    } catch {
      set({ profile: null })
    } finally {
      set({ profileLoading: false })
    }
  },

  signIn: async (email, password) => {
    if (!supabase) return { error: new Error('Supabase not configured') }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) return { error }
    set({ session: data.session })
    await get().refreshProfile()
    return { error: null }
  },

  signOut: async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    set({ session: null, profile: null, profileLoading: false })
  },

  isAdmin: () => get().profile?.role === 'admin',
}))
