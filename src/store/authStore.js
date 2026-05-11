import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

export const useAuthStore = create((set, get) => ({
  session: null,
  profile: null,
  loading: true,
  theme: typeof localStorage !== 'undefined' ? localStorage.getItem('admin-theme') || 'dark' : 'dark',

  setTheme: (theme) => {
    localStorage.setItem('admin-theme', theme)
    set({ theme })
  },

  /** Returns cleanup to unsubscribe auth listener (call from useEffect). */
  initAuth: async () => {
    if (!isSupabaseConfigured || !supabase) {
      set({ session: null, profile: null, loading: false })
      return () => {}
    }

    const { data: { session } } = await supabase.auth.getSession()
    set({ session })
    if (session?.user) {
      await get().refreshProfile()
    } else {
      set({ profile: null })
    }
    set({ loading: false })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ session })
      if (session?.user) await get().refreshProfile()
      else set({ profile: null })
    })

    return () => sub.subscription.unsubscribe()
  },

  refreshProfile: async () => {
    if (!supabase) return
    const uid = get().session?.user?.id
    if (!uid) return
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role')
      .eq('id', uid)
      .maybeSingle()
    if (!error) set({ profile: data })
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
    set({ session: null, profile: null })
  },

  isAdmin: () => get().profile?.role === 'admin',
}))
