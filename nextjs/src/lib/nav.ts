/* Sections are numbered (0 About, 1 Research…). The numbers are also keyboard shortcuts:
   pressing 1 anywhere opens Research. */
export const NAV_LINKS: Array<{ href: string; label: string; short: string; n: number }> = [
  { href: '/', label: 'About', short: 'About', n: 0 },
  { href: '/publications', label: 'Research', short: 'Research', n: 1 },
  { href: '/projects', label: 'Projects', short: 'Projects', n: 2 },
  { href: '/experience', label: 'Experience', short: 'Work', n: 3 },
  { href: '/blogs', label: 'Writing', short: 'Writing', n: 4 },
]

/* Pages sit in a row (the nav order), so moving right slides content in from the right and moving left
   slides it back: the animation says where you went. Hash links and same-page links carry no type. */
const order = (path: string) => NAV_LINKS.findIndex(l => l.href === (path.split(/[?#]/)[0] || '/'))
export function navDirection(from: string, to: string): string[] {
  const a = order(from), b = order(to)
  if (a < 0 || b < 0 || a === b) return []
  return [b > a ? 'nav-forward' : 'nav-back']
}
