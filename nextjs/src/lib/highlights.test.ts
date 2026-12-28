import { describe, expect, it } from 'vitest'
import type { Publication } from '@/types'
import { parseFeaturedPublicationIds, selectHighlightedPublications } from './highlights'

const makePub = (id: number, overrides: Partial<Publication> = {}): Publication => ({
  id,
  title: `Paper ${id}`,
  publication_year: 2026 - id,
  is_published: true,
  ...overrides,
})

describe('parseFeaturedPublicationIds', () => {
  it('parses deduplicated positive integer IDs from JSON string or object', () => {
    expect(parseFeaturedPublicationIds({ featured_publication_ids: [3, 1, 3, '2', 0, -4, 'bad'] })).toEqual([3, 1, 2])
    expect(parseFeaturedPublicationIds(JSON.stringify({ featured_publication_ids: [4, 2] }))).toEqual([4, 2])
  })

  it('returns empty array for missing or invalid configs', () => {
    expect(parseFeaturedPublicationIds(null)).toEqual([])
    expect(parseFeaturedPublicationIds('{bad json')).toEqual([])
    expect(parseFeaturedPublicationIds({})).toEqual([])
  })
})

describe('selectHighlightedPublications', () => {
  const pubs = [
    makePub(1, { thumbnail_url: '/a.png' }),
    makePub(2, { thumbnail_url: '/b.png' }),
    makePub(3),
    makePub(4, { thumbnail_url: '/d.png' }),
  ]

  it('falls back to top 3 papers with thumbnails when nothing is explicitly pinned', () => {
    expect(selectHighlightedPublications(pubs, []).map(p => p.id)).toEqual([1, 2, 4])
  })

  it('uses explicit featuredIds when configured', () => {
    expect(selectHighlightedPublications(pubs, [2, 3]).map(p => p.id)).toEqual([2, 3])
  })

  it('prefers native is_featured flag when set on publications', () => {
    const flagged = pubs.map(p => (p.id === 3 ? { ...p, is_featured: true } : p))
    expect(selectHighlightedPublications(flagged, [1, 2]).map(p => p.id)).toEqual([3])
  })

  it('falls back gracefully if featuredIds only reference unpublished or deleted papers', () => {
    expect(selectHighlightedPublications(pubs, [999]).map(p => p.id)).toEqual([1, 2, 4])
  })
})
