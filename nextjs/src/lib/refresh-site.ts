'use server'

import { revalidatePath } from 'next/cache'
import { isSupabaseConfigured } from '@/lib/dev-data'
import { createClient } from '@/lib/supabase-server'

/* Rebuild every public page (and /search.json) on the next request, instead of waiting for the 60-second
   cache to run out. On Vercel this clears the cached pages everywhere, so any computer that opens the site
   afterwards gets the new content. Only a signed-in admin can trigger it. */
export async function refreshSite(): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { ok: false, error: 'Not signed in' }
  }
  revalidatePath('/', 'layout')
  return { ok: true }
}
