import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { createServerClient } from '@supabase/ssr'
import {
  isSupabaseConfigured,
  MOCK_BLOGS,
  MOCK_CERTIFICATIONS,
  MOCK_EXPERIENCES,
  MOCK_PROFILE,
  MOCK_PROJECTS,
  MOCK_PUBLICATIONS,
} from '@/lib/dev-data'
import type { Blog, Certification, Experience, Profile, Project, Publication } from '@/types'

export interface PublicPageData {
  profile: Profile | null
  experiences: Experience[]
  publications: Publication[]
  projects: Project[]
  blogs: Blog[]
  certifications: Certification[]
}

const MOCK_DATA: PublicPageData = {
  profile: MOCK_PROFILE,
  experiences: MOCK_EXPERIENCES,
  publications: MOCK_PUBLICATIONS,
  projects: MOCK_PROJECTS,
  blogs: MOCK_BLOGS,
  certifications: MOCK_CERTIFICATIONS,
}

// L1 in-memory SWR cache + L2 Next.js Data Cache (shared across Vercel serverless invocations & routes).
// Admin edits call refreshSite(), which invalidates both L1 and L2 immediately.
const FRESH_MS = 300_000
const g = globalThis as typeof globalThis & {
  __portfolioCache?: { data: PublicPageData; fetchedAt: number } | null
  __portfolioInflight?: Promise<PublicPageData> | null
  __crossrefMonths?: Map<string, number | null>
}

export function invalidatePublicPageData() {
  g.__portfolioCache = null
  g.__portfolioInflight = null
}

async function fetchPublicPageData(): Promise<PublicPageData> {
  if (!isSupabaseConfigured()) return MOCK_DATA

  try {
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookies: { getAll: () => [], setAll: () => {} },
    })
    const [
      { data: profile },
      { data: experiences },
      { data: publications },
      { data: projects },
      { data: blogs },
      { data: certifications },
    ] = await Promise.all([
      supabase.from('profile').select('*').limit(1).single(),
      supabase.from('experience').select('*').eq('is_published', true).order('display_order'),
      supabase.from('publications').select('*').eq('is_published', true).order('display_order'),
      supabase.from('projects').select('*').eq('is_published', true).order('display_order'),
      supabase.from('blogs').select('*').eq('is_published', true).order('display_order'),
      supabase.from('certifications').select('*').eq('is_published', true).order('issued_date', { ascending: false }),
    ])

    return withPreviewSamples({
      profile: profile ?? null,
      experiences: experiences ?? [],
      publications: await withPublishedMonths(publications ?? []),
      projects: projects ?? [],
      blogs: blogs ?? [],
      certifications: certifications ?? [],
    })
  } catch {
    return MOCK_DATA
  }
}

const fetchCachedPublicData = unstable_cache(
  fetchPublicPageData,
  ['public-page-data'],
  { tags: ['public-data'], revalidate: 3600 },
)

function triggerRefresh(): Promise<PublicPageData> {
  if (!g.__portfolioInflight) {
    g.__portfolioInflight = fetchCachedPublicData()
      .then(data => {
        g.__portfolioCache = { data, fetchedAt: Date.now() }
        g.__portfolioInflight = null
        return data
      })
      .catch(() => {
        g.__portfolioInflight = null
        return g.__portfolioCache?.data ?? MOCK_DATA
      })
  }
  return g.__portfolioInflight
}

export const getPublicPageData = cache(async (): Promise<PublicPageData> => {
  const hit = g.__portfolioCache
  if (hit) {
    if (Date.now() - hit.fetchedAt > FRESH_MS) void triggerRefresh()
    return hit.data
  }
  return triggerRefresh()
})

/* A paper's month (for the home page's Recently list) comes from the admin's month field when set; otherwise
   it's looked up once from Crossref by DOI and memoized in-process (publication dates don't change). */
async function withPublishedMonths(pubs: Publication[]): Promise<Publication[]> {
  if (!g.__crossrefMonths) g.__crossrefMonths = new Map()
  const memo = g.__crossrefMonths

  return Promise.all(pubs.map(async p => {
    if (p.publication_month || !p.doi || !p.publication_year) return p
    const key = `${p.doi}:${p.publication_year}`
    if (memo.has(key)) {
      const cached = memo.get(key)
      return cached ? { ...p, publication_month: cached } : p
    }
    try {
      const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(p.doi)}`, {
        next: { revalidate: 60 * 60 * 24 * 7 },
        signal: AbortSignal.timeout(1500),
      })
      if (!res.ok) {
        memo.set(key, null)
        return p
      }
      const { message: m } = await res.json()
      const [year, month] = (m['published-online'] ?? m.created)?.['date-parts']?.[0] ?? []
      const resolved = year === p.publication_year && month ? month : null
      memo.set(key, resolved)
      return resolved ? { ...p, publication_month: resolved } : p
    } catch {
      memo.set(key, null)
      return p
    }
  }))
}

function withPreviewSamples(data: PublicPageData): PublicPageData {
  const photo = process.env.PREVIEW_PHOTO
  if (photo && data.profile) data = { ...data, profile: { ...data.profile, profile_image_url: photo } }
  if (process.env.NODE_ENV !== 'development' || process.env.PREVIEW_SAMPLES !== '1') return data
  return {
    ...data,
    profile: data.profile && !data.profile.profile_image_url ? { ...data.profile, profile_image_url: '/sample-avatar.svg' } : data.profile,
    certifications: data.certifications.length ? data.certifications : MOCK_CERTIFICATIONS,
  }
}
