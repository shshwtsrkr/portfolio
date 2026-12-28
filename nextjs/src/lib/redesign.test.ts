import { describe, expect, it } from 'vitest'
import { navDirection } from '@/lib/nav'
import { buildSearchIndex, fold } from '@/lib/search'
import { topicOf } from '@/lib/topics'
import type { PublicPageData } from '@/lib/public-page-data'

describe('navDirection', () => {
  it('slides forward when moving right along the nav, back when moving left', () => {
    expect(navDirection('/', '/projects')).toEqual(['nav-forward'])
    expect(navDirection('/projects', '/publications')).toEqual(['nav-back'])
  })
  it('ignores hashes and queries, and gives no type for same page or unknown paths', () => {
    expect(navDirection('/', '/publications#pub-3')).toEqual(['nav-forward'])
    expect(navDirection('/publications', '/publications?q=x')).toEqual([])
    expect(navDirection('/nope', '/')).toEqual([])
  })
})

describe('topicOf', () => {
  it('places work by its own words', () => {
    expect(topicOf('Tumor segmentation and survival prediction')).toBe('medical')
    expect(topicOf('Domain Agnostic Text Recognizer')).toBe('text')
    expect(topicOf('Geolocating cadastral aerial images')).toBe('geo')
    expect(topicOf('Log analysis with Hadoop')).toBe('other')
  })
})

describe('buildSearchIndex', () => {
  const data: PublicPageData = {
    profile: { id: 1, name: 'A B', title: 'R', about: '', socials: [{ platform: 'email', url: 'a@b.c' }, { platform: 'github', url: 'https://github.com/x' }], resume_file_url: 'https://x/cv.pdf' },
    publications: [{ id: 3, title: 'DATR: Domain Agnostic Text Recognizer', venue: 'ICPR 2024', publication_year: 2024, authors: 'A B' }],
    projects: [], experiences: [], blogs: [], certifications: [],
  }
  const index = buildSearchIndex(data)
  it('indexes papers with venue and topic, and a typed-only cite action', () => {
    const paper = index.find(i => i.id === 'pub-3')!
    expect(paper.href).toBe('/publications/datr-domain-agnostic-text-recognizer')
    expect(paper.q).toContain('icpr')
    expect(paper.q).toContain('scene & text')
    const cite = index.find(i => i.id === 'cite-3')!
    expect(cite.typed).toBe(true)
    expect(cite.text).toMatch(/^@inproceedings\{/)
  })
  it('hides Writing when there are no posts, and adds contact actions', () => {
    expect(index.some(i => i.href === '/blogs')).toBe(false)
    expect(index.find(i => i.id === 'act-email')?.text).toBe('a@b.c')
    expect(index.find(i => i.id === 'act-cv')?.href).toMatch(/^\/api\/resume\?v=/)
  })
  it('folds accents so "resume" finds "résumé"', () => {
    expect(fold('Résumé')).toBe('resume')
  })
})

describe('paper order', () => {
  it('is newest first, with same-month papers in display order', async () => {
    const { newestFirst } = await import('@/lib/refs')
    const p = (id: number, y: number, m: number, d: number) => ({ id, publication_year: y, publication_month: m, display_order: d }) as never
    const pubs = [p(1, 2024, 12, 2), p(2, 2024, 12, 1), p(3, 2026, 1, 0), p(4, 2025, 9, 0)]
    expect(newestFirst(pubs).map(x => (x as { id: number }).id)).toEqual([3, 4, 2, 1])
  })
})
