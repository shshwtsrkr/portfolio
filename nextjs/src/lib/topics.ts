import type { Project, Publication } from '@/types'
import { shortDate, venueAbbr } from '@/lib/format'

/* Research topics. Each paper and project is placed by keyword rules on its own text, so new work added in
   the admin lands in the right place without any tagging. The same topics drive the map's islands, the
   coloured dot on every card, and the topic filters on the Research and Projects pages. */
export type Topic = 'text' | 'medical' | 'geo' | 'other'
export const TOPIC_ORDER: Topic[] = ['medical', 'text', 'geo', 'other']
export const TOPIC_LABEL: Record<Topic, string> = { text: 'Scene & text', medical: 'Medical imaging', geo: 'Aerial & geo', other: 'Other ML' }

export function topicOf(...text: Array<string | null | undefined>): Topic {
  const t = text.filter(Boolean).join(' ').toLowerCase()
  if (/tumou?r|medical|surviv|biopsy|cancer|\bmri\b|leukemia|patholog|clinical|radiolog/.test(t)) return 'medical'
  if (/aerial|cadastral|geoloc|satellite|remote sens/.test(t)) return 'geo'
  if (/\btext\b|ocr|spott|recogni[sz]er|document|scene|handwrit|character/.test(t)) return 'text'
  return 'other'
}
export const pubTopic = (p: Publication) => topicOf(p.title, p.abstract_text)
export const projectTopic = (p: Project) => topicOf(p.title, p.technologies, p.description)

/** Topics present in a list, in display order, with how many entries each has. */
export function topicCounts(topics: Topic[]) {
  return TOPIC_ORDER.map(t => ({ key: t, label: TOPIC_LABEL[t], count: topics.filter(x => x === t).length })).filter(t => t.count > 0)
}

export interface WorkPoint { key: string; kind: 'paper' | 'project'; title: string; meta: string; topic: Topic; sort: string; href: string }

// Project dates arrive as ISO strings or text like "Nov 2022"; normalise to YYYY-MM so papers and projects sort together.
export function yearMonth(v?: string | null): string {
  if (!v) return '0000-00'
  const d = new Date(/^\d{4}-\d{2}(-\d{2})?$/.test(v) ? `${v.slice(0, 10)}T00:00:00` : v)
  return isNaN(d.getTime()) ? (v.match(/(19|20)\d{2}/)?.[0] ?? '0000') + '-00' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function toWorkPoints(publications: Publication[], projects: Project[]): WorkPoint[] {
  return [
    ...publications.map<WorkPoint>(p => ({
      key: `pub-${p.id}`, kind: 'paper', title: p.title,
      meta: [venueAbbr(p.venue), p.publication_year].filter(Boolean).join(' '),
      topic: pubTopic(p), sort: `${p.publication_year ?? 0}-${String(p.publication_month || 6).padStart(2, '0')}`, href: `/publications#pub-${p.id}`,
    })),
    ...projects.map<WorkPoint>(p => ({
      key: `proj-${p.id}`, kind: 'project', title: p.title,
      meta: shortDate(p.completed_date) || 'Project',
      topic: projectTopic(p), sort: yearMonth(p.completed_date), href: `/projects#proj-${p.id}`,
    })),
  ]
}
