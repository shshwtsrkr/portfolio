import { isFinalStatus, venueAbbr } from '@/lib/format'
import type { PublicPageData } from '@/lib/public-page-data'

/* "Recently": a short log built from the content itself (papers, roles, certifications), so it never goes
   stale. Grouped by year with a 3-letter month beside each entry; roles take the month from their start date,
   papers from their optional month field (blank if unset). */
export type NewsKind = 'Paper' | 'New role' | 'Certification'
export interface NewsItem { key: string; kind?: NewsKind; work?: string; sort: string; year: string; month: string; text: string }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthName = (m?: number | null) => (m && m >= 1 && m <= 12 ? MONTHS[m - 1] : '')

// Papers read as events ("Accepted at MICCAI: …") rather than bare titles, so the list says what happened.
function paperEvent(status?: string | null, venue?: string | null) {
  const at = venue ? venueAbbr(venue) : ''
  if (!isFinalStatus(status)) return status!.trim()
  if (/^accepted$/i.test(status?.trim() || '')) return at ? `Accepted at ${at}` : 'Accepted'
  return at ? `Published in ${at}` : 'Published'
}

export function buildNews({ publications, experiences, certifications }: Pick<PublicPageData, 'publications' | 'experiences' | 'certifications'>, limit = 5): NewsItem[] {
  const items: NewsItem[] = []
  for (const p of publications) {
    if (!p.publication_year) continue
    const m = p.publication_month
    items.push({ key: `p${p.id}`, kind: 'Paper', work: `pub-${p.id}`, sort: `${p.publication_year}-${String(m || 12).padStart(2, '0')}`, year: `${p.publication_year}`, month: monthName(m), text: `${paperEvent(p.status, p.venue)}: ${p.title}` })
  }
  // A role at a company you'd already worked at is a promotion: shown untagged as "Role @ Company". Anything else is a new job.
  const byStart = experiences.filter(e => e.start_date).sort((a, b) => a.start_date.localeCompare(b.start_date))
  const company = (c: string) => c.trim().toLowerCase()
  for (const [i, e] of byStart.entries()) {
    const promoted = byStart.slice(0, i).some(prev => company(prev.company) === company(e.company))
    items.push({ key: `e${e.id}`, kind: promoted ? undefined : 'New role', sort: e.start_date.slice(0, 7), year: e.start_date.slice(0, 4), month: monthName(Number(e.start_date.slice(5, 7))), text: promoted ? `${e.role} @ ${e.company}` : `Joined ${e.company} as ${e.role}` })
  }
  for (const c of certifications) {
    if (!c.issued_date) continue
    items.push({ key: `c${c.id}`, kind: 'Certification', sort: c.issued_date.slice(0, 7), year: c.issued_date.slice(0, 4), month: monthName(Number(c.issued_date.slice(5, 7))), text: `Earned ${c.issuer} ${c.name} certification` })
  }
  return items.sort((a, b) => b.sort.localeCompare(a.sort)).slice(0, limit)
}
