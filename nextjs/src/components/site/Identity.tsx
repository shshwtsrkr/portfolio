import Link from 'next/link'
import type { Experience } from '@/types'

/* The identity lines (name, role, where they work now) appear twice: large in the landing header and small in the
   sidebar. Only one copy shows at a time (see Dock.tsx), so both are built from the same pieces here. */

export interface Affiliation { id: number; role: string; company: string }

// One affiliation per current organisation, newest first.
export function currentAffiliations(experiences: Experience[]): Affiliation[] {
  return [...new Map(experiences.filter(e => e.is_current || !e.end_date)
    .sort((a, b) => (b.start_date || '').localeCompare(a.start_date || ''))
    .map(e => [e.company.trim(), { id: e.id, role: plain(e.role), company: plain(e.company) }] as const)).values()]
}

// The sidebar is a client component, so these lines stay plain text there (no Markdown renderer in the bundle);
// the header uses the same plain text so both copies always read the same.
export const plain = (s: string) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`~]/g, '').trim()

export function AffLine({ a, types }: { a: Affiliation; types?: string[] }) {
  return (
    <li>
      <i className="aff-dot" aria-hidden="true" />
      <span><span className="aff-role">{a.role}</span> <span className="aff-at">at</span> <Link href={`/experience#exp-${a.id}`} transitionTypes={types}>{a.company}</Link></span>
    </li>
  )
}

/* The site mark (same drawing as the favicon): an S on a sage tile. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <rect width="100" height="100" rx="30" fill="currentColor" />
      <path className="mark-s" transform="translate(22.03 77.11) scale(0.05258)" d="M533 36Q381 36 270 -7.5Q159 -51 99 -114Q53 -154 52 -210.5Q51 -267 94 -307L94 -308Q133 -343 183.5 -343.5Q234 -344 280 -310Q318 -277 386 -249Q454 -221 547 -221Q612 -221 647.5 -241Q683 -261 683 -300L683 -300Q683 -333 647 -353Q611 -373 462 -413Q285 -459 191.5 -537Q98 -615 98 -735L98 -735Q98 -892 224 -979.5Q350 -1067 549 -1067Q665 -1067 762.5 -1034.5Q860 -1002 910 -953Q959 -913 963 -855Q967 -797 925 -755L924 -756Q890 -723 846.5 -721Q803 -719 757 -747Q718 -774 658.5 -794Q599 -814 542 -814Q491 -814 457.5 -796Q424 -778 424 -744L424 -744Q424 -714 461 -695.5Q498 -677 634 -640Q829 -588 920.5 -512.5Q1012 -437 1012 -312L1012 -312Q1012 -157 883 -60.5Q754 36 533 36Z" />
    </svg>
  )
}
