import { Md, MdInline } from '@/components/Markdown'
import { shortDate } from '@/lib/format'
import type { Experience } from '@/types'

const isCurrent = (e: Experience) => !!e.is_current || !e.end_date
const range = (e: Experience) => `${shortDate(e.start_date)} – ${isCurrent(e) ? 'now' : shortDate(e.end_date)}`
const companyKey = (c: string) => c.trim().toLowerCase()
const year = (d?: string | null) => (d || '').slice(0, 4)

/* Roles at the same company are one entry, so a promotion reads as a career at one place rather than
   two jobs. Entries keep the admin's order (by each company's first entry); roles inside run newest first. */
function groupByCompany(experiences: Experience[]): Experience[][] {
  const groups = new Map<string, Experience[]>()
  for (const e of experiences) {
    const k = companyKey(e.company)
    groups.set(k, [...(groups.get(k) ?? []), e])
  }
  return [...groups.values()].map(g => g.sort((a, b) => (b.start_date || '').localeCompare(a.start_date || '')))
}

/* Years in the margin, organisation as the heading, each role a stop on a rail (newest first, current one filled). */
export default function ExperienceList({ experiences }: { experiences: Experience[] }) {
  return (
    <ol className="refs">
      {groupByCompany(experiences).map(roles => {
        const [latest] = roles
        const first = roles[roles.length - 1]
        const current = isCurrent(latest)
        return (
          <li key={latest.id} className="ref xp">
            <span className="ref-n is-date">{year(first.start_date)}–{current ? 'now' : year(latest.end_date)}</span>
            <div className="ref-body">
              <h3 className="ref-title"><MdInline>{latest.company}</MdInline></h3>
              <ol className="stages">
                {roles.map((r, i) => (
                  <li key={r.id} id={`exp-${r.id}`} className="stage" data-latest={(i === 0 && current) || undefined}>
                    <p className="stage-role"><MdInline>{r.role}</MdInline>{i === 0 && current && <span className="now-tag"><i className="live" aria-hidden="true" />Current</span>}</p>
                    <p className="stage-dates">{range(r)}</p>
                    {r.description && <div className="ref-desc prose"><Md>{r.description}</Md></div>}
                  </li>
                ))}
              </ol>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
