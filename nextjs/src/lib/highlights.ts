import type { Publication } from '@/types'

/** Safely parse profile.oneliner_config (JSON string or object) into a plain record. */
export function parseOnelinerConfig(v: unknown): Record<string, unknown> {
  if (v && typeof v === 'object' && !Array.isArray(v)) return v as Record<string, unknown>
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Record<string, unknown>
    } catch {
      return {}
    }
  }
  return {}
}

/** Extract explicitly pinned highlight publication IDs from profile.oneliner_config. */
export function parseFeaturedPublicationIds(onelinerConfig: unknown): number[] {
  const cfg = parseOnelinerConfig(onelinerConfig)
  const raw = cfg.featured_publication_ids
  if (!Array.isArray(raw)) return []
  const seen = new Set<number>()
  const out: number[] = []
  for (const item of raw) {
    const n = Number(item)
    if (Number.isInteger(n) && n > 0 && !seen.has(n)) {
      seen.add(n)
      out.push(n)
    }
  }
  return out
}

/** Determine which publications appear in Home "01 Highlights".
 *  1. If any publication carries the native `is_featured` flag (column exists & any row is true), use those.
 *  2. Otherwise, if `featuredIds` from profile.oneliner_config match any published papers, use those.
 *  3. Otherwise, fall back gracefully to the top `fallbackLimit` papers with figures (or top papers overall). */
export function selectHighlightedPublications(
  pubs: Publication[],
  featuredIds: number[] = [],
  fallbackLimit = 3,
): Publication[] {
  const explicitColumn = pubs.filter(p => p.is_featured === true)
  if (explicitColumn.length > 0) return explicitColumn

  if (featuredIds.length > 0) {
    const pinned = new Set(featuredIds)
    const matched = pubs.filter(p => pinned.has(p.id))
    if (matched.length > 0) return matched
  }

  const withThumbs = pubs.filter(p => p.thumbnail_url)
  return (withThumbs.length >= 2 ? withThumbs : pubs).slice(0, fallbackLimit)
}
