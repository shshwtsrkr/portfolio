/* Theme flow: open in archival light mode by default so every first-time visitor sees the crisp
   white lab-sheet aesthetic; once toggled, remember their explicit choice in localStorage. */
export type Theme = 'light' | 'dark'

export const systemTheme = (): Theme => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

export function chooseTheme(next: Theme) {
  document.documentElement.setAttribute('data-theme', next)
  try {
    localStorage.setItem('theme', next)
  } catch { /* Without storage the choice still applies for this visit. */ }
}

/* Smooth View Transitions circular clip-path wipe radiating from the click origin (with instant fallback and
   full prefers-reduced-motion compliance). */
export function toggleTheme(origin?: { clientX?: number; clientY?: number }) {
  const root = document.documentElement
  const next: Theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> }
  }
  if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return chooseTheme(next)
  }

  const x = origin?.clientX ?? window.innerWidth - 48
  const y = origin?.clientY ?? 36
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  root.classList.add('theming')
  const transition = doc.startViewTransition(() => chooseTheme(next))
  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 380,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {})
  transition.finished.finally(() => root.classList.remove('theming'))
}
