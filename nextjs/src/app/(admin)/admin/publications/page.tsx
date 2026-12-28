import { createClient } from '@/lib/supabase-server'
import PublicationsAdmin from '@/components/admin/PublicationsAdmin'
import { isSupabaseConfigured, MOCK_PROFILE, MOCK_PUBLICATIONS } from '@/lib/dev-data'
import { parseFeaturedPublicationIds } from '@/lib/highlights'

export default async function AdminPublicationsPage() {
  if (!isSupabaseConfigured()) {
    return (
      <PublicationsAdmin
        initialPublications={MOCK_PUBLICATIONS}
        profileId={MOCK_PROFILE.id}
        initialFeaturedIds={parseFeaturedPublicationIds(MOCK_PROFILE.oneliner_config)}
        devMode
      />
    )
  }
  const supabase = await createClient()
  const [{ data: publications }, { data: profile }] = await Promise.all([
    supabase.from('publications').select('*').order('display_order', { ascending: true }),
    supabase.from('profile').select('id, oneliner_config').limit(1).single(),
  ])
  return (
    <PublicationsAdmin
      initialPublications={publications ?? []}
      profileId={profile?.id ?? null}
      initialFeaturedIds={parseFeaturedPublicationIds(profile?.oneliner_config)}
    />
  )
}
