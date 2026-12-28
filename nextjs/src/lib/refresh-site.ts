'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { isSupabaseConfigured } from '@/lib/dev-data'
import { invalidatePublicPageData } from '@/lib/public-page-data'
import { createClient } from '@/lib/supabase-server'

/* Rebuild every public page (and /search.json) immediately after any admin edit.
   Invalidates L1 in-memory cache, L2 Next.js Data Cache ('public-data'), and all ISR routes. */
export async function refreshSite(): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { ok: false, error: 'Not signed in' }
  }
  invalidatePublicPageData()
  revalidateTag('public-data', 'max')
  revalidatePath('/', 'layout')
  return { ok: true }
}
