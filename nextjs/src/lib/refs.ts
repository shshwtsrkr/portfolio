import type { Publication } from '@/types'

/** Newest first; same-month papers keep the admin's display order. */
export const newestFirst = (pubs: Publication[]) => [...pubs].sort((a, b) =>
  (b.publication_year ?? 0) - (a.publication_year ?? 0) || (b.publication_month ?? 0) - (a.publication_month ?? 0)
  || (a.display_order ?? 0) - (b.display_order ?? 0) || b.id - a.id)
