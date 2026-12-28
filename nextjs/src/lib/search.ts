import { bibtex, isFinalStatus, pubSlug, resumeHref, shortDate, venueAbbr, venueName } from '@/lib/format'
import { NAV_LINKS } from '@/lib/nav'
import { emailOf, roleOf, socialsOf } from '@/lib/profile'
import { pubTopic, projectTopic, TOPIC_LABEL } from '@/lib/topics'
import type { PublicPageData } from '@/lib/public-page-data'

/* One index for the whole site, served as /search.json and searched in the browser by the command palette.
   Every entry carries its own lowercased haystack (`q`), so matching is a plain substring test per word. */
export type SearchKind = 'page' | 'paper' | 'project' | 'role' | 'post' | 'cert' | 'link' | 'action' | 'cite'
export interface SearchItem {
  id: string
  kind: SearchKind
  title: string
  sub?: string
  href?: string
  /** For actions: what to do. 'copy' copies `text`; 'theme' flips the theme. */
  act?: 'copy' | 'theme'
  text?: string
  /** Shown only once the visitor has typed something (e.g. one "cite" action per paper). */
  typed?: boolean
  q: string
}

export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const hay = (...parts: Array<string | number | null | undefined>) => fold(parts.filter(v => v !== null && v !== undefined && v !== '').join(' '))

export function buildSearchIndex({ profile, publications, projects, experiences, blogs, certifications }: PublicPageData): SearchItem[] {
  const items: SearchItem[] = []
  const pageWords: Record<string, string> = {
    '/': 'home about bio contact cv resume',
    '/publications': 'papers publications research bibliography citations',
    '/projects': 'projects code builds',
    '/experience': 'experience work jobs career roles certifications',
    '/blogs': 'writing blog posts articles',
  }
  for (const l of NAV_LINKS) {
    if (l.href === '/blogs' && !blogs.length) continue
    const title = l.href === '/' ? 'Home' : l.label
    items.push({ id: `page${l.href}`, kind: 'page', title, sub: `Section ${l.n} · press ${l.n}`, href: l.href, q: hay(title, l.label, pageWords[l.href]) })
  }
  for (const p of publications) {
    const topic = TOPIC_LABEL[pubTopic(p)]
    const status = isFinalStatus(p.status) ? '' : p.status
    items.push({
      id: `pub-${p.id}`, kind: 'paper', title: p.title, href: `/publications/${pubSlug(p)}`,
      sub: [venueAbbr(p.venue), p.publication_year, status, topic].filter(Boolean).join(' · '),
      q: hay(p.title, p.authors, p.venue, venueAbbr(p.venue), venueName(p.venue), p.publication_year, p.status, topic, p.abstract_text, p.doi, 'paper'),
    })
    items.push({
      id: `cite-${p.id}`, kind: 'cite', title: `Copy BibTeX: ${p.title}`, act: 'copy', text: bibtex(p), typed: true,
      sub: [venueAbbr(p.venue), p.publication_year].filter(Boolean).join(' '),
      q: hay('cite bibtex citation reference', p.title, venueAbbr(p.venue), p.publication_year),
    })
  }
  for (const p of projects) {
    const topic = TOPIC_LABEL[projectTopic(p)]
    items.push({
      id: `proj-${p.id}`, kind: 'project', title: p.title, href: `/projects#proj-${p.id}`,
      sub: [shortDate(p.completed_date), p.technologies].filter(Boolean).join(' · '),
      q: hay(p.title, p.technologies, p.description, p.status, p.completed_date, topic, 'project'),
    })
  }
  for (const e of experiences) {
    const end = e.is_current || !e.end_date ? 'now' : shortDate(e.end_date)
    items.push({
      id: `exp-${e.id}`, kind: 'role', title: `${e.role}`, href: `/experience#exp-${e.id}`,
      sub: `${e.company} · ${shortDate(e.start_date)} – ${end}`,
      q: hay(e.role, e.company, e.description, shortDate(e.start_date), 'experience work job'),
    })
  }
  for (const c of certifications) {
    items.push({
      id: `cert-${c.id}`, kind: 'cert', title: c.name, href: c.credential_url || '/experience#certifications',
      sub: `${c.issuer} · ${shortDate(c.issued_date)}`, q: hay(c.name, c.issuer, 'certification certificate certified'),
    })
  }
  for (const b of blogs) {
    items.push({
      id: `post-${b.id}`, kind: 'post', title: b.title, href: b.external_url || `/blogs#post-${b.id}`,
      sub: [shortDate(b.date), b.tag].filter(Boolean).join(' · '), q: hay(b.title, b.description, b.tag, b.content?.slice(0, 2000), 'post writing'),
    })
  }
  for (const s of socialsOf(profile)) {
    if (s.isMail) continue
    items.push({ id: `link-${s.key}`, kind: 'link', title: s.label, href: s.href, sub: s.href.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48), q: hay(s.label, s.key, 'profile link social') })
  }
  const email = emailOf(profile)
  if (email) items.push({ id: 'act-email', kind: 'action', title: 'Copy email address', sub: email, act: 'copy', text: email, q: hay('email mail contact copy reach', email) })
  const cv = resumeHref(profile?.resume_file_url)
  if (cv) items.push({ id: 'act-cv', kind: 'action', title: 'Open CV (PDF)', sub: roleOf(profile), href: cv, q: hay('cv resume download pdf') })
  items.push({ id: 'act-theme', kind: 'action', title: 'Switch light / dark theme', act: 'theme', q: hay('theme dark light mode night toggle') })
  return items
}
