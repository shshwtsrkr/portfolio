import { Md, MdInline } from '@/components/Markdown'
import { shortDate } from '@/lib/format'
import type { Experience } from '@/types'

const isCurrent = (e: Experience) => !!e.is_current
const companyKey = (c: string) => c.trim().toLowerCase()
const year = (d?: string | null) => (d || '').slice(0, 4)

/* Roles at the same company are one entry, so a promotion reads as a career at one place rather than
   two jobs. Entries keep the admin's order; inside a company, current roles sit first, then by
   display_order and newest start_date. */
function groupByCompany(experiences: Experience[]): Experience[][] {
  const groups = new Map<string, Experience[]>()
  for (const e of experiences) {
    const k = companyKey(e.company)
    groups.set(k, [...(groups.get(k) ?? []), e])
  }
  return [...groups.values()].map(g =>
    g.sort((a, b) =>
      Number(isCurrent(b)) - Number(isCurrent(a))
      || (a.display_order ?? 999) - (b.display_order ?? 999)
      || (b.start_date || '').localeCompare(a.start_date || ''),
    ),
  )
}

function stageDate(role: Experience, nextRole?: Experience): string | null {
  // Continuous role progression sharing the same start_date: omit an artificial start date on the current top role.
  if (isCurrent(role) && nextRole && !nextRole.end_date && nextRole.start_date === role.start_date) {
    return null
  }
  const start = shortDate(role.start_date)
  if (!start) return null
  if (isCurrent(role)) return `${start} – now`
  if (role.end_date) return `${start} – ${shortDate(role.end_date)}`
  return `from ${start}`
}

/* Years in the margin, organisation as the heading, each role a stop on a rail (newest first, current one filled). */
export default function ExperienceList({ experiences }: { experiences: Experience[] }) {
  return (
    <ol className="refs">
      {groupByCompany(experiences).map(roles => {
        const [latest] = roles
        const earliestStart = roles.map(r => r.start_date).filter(Boolean).sort()[0]
        const current = roles.some(isCurrent)
        const latestEnd = roles.map(r => r.end_date).filter(Boolean).sort().at(-1)
        return (
          <li key={latest.id} className="ref xp">
            <span className="ref-n is-date">{year(earliestStart)}–{current ? 'now' : year(latestEnd)}</span>
            <div className="ref-body">
              <h2 className="ref-title"><MdInline>{latest.company}</MdInline></h2>
              <ol className="stages">
                {roles.map((r, i) => {
                  const dates = stageDate(r, roles[i + 1])
                  return (
                    <li key={r.id} id={`exp-${r.id}`} className="stage" data-latest={(i === 0 && current) || undefined}>
                      <p className="stage-role">
                        <MdInline>{r.role}</MdInline>
                        {i === 0 && current && <span className="now-tag">Current</span>}
                      </p>
                      {dates && <p className="stage-dates">{dates}</p>}
                      {r.description && <div className="ref-desc prose"><Md>{r.description}</Md></div>}
                    </li>
                  )
                })}
              </ol>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
