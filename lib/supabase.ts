import type { SupabaseClient } from '@supabase/supabase-js'

let browserClient: SupabaseClient | null = null
let browserClientPromise: Promise<SupabaseClient | null> | null = null

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )
}

export async function getSupabaseBrowserClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null
  if (browserClient) return browserClient
  if (!browserClientPromise) {
    browserClientPromise = import('@supabase/supabase-js')
      .then(mod => {
        browserClient = mod.createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        return browserClient
      })
      .catch(error => {
        browserClientPromise = null
        console.error('Failed to lazy load Supabase client:', error)
        return null
      })
  }
  return browserClientPromise
}
