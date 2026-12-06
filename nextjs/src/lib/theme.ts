/* Theme flow: follow the device's light/dark setting until the visitor toggles. A toggle to the opposite of
   the device is saved; toggling back to match the device clears it, so the site follows the device again.
   The first-paint script in app/layout.tsx applies the same rule and tracks device changes live. */
export type Theme = 'light' | 'dark'

export const systemTheme = (): Theme => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

export function chooseTheme(next: Theme) {
  document.documentElement.setAttribute('data-theme', next)
  try {
    if (next === systemTheme()) localStorage.removeItem('theme')
    else localStorage.setItem('theme', next)
  } catch { /* Without storage the choice still applies for this visit. */ }
}

/* Theme flip as a crossfade. The bar is normally its own view-transition layer (so it stays put while pages
   slide); `theming` lifts that while the theme changes so the bar fades with everything else. */
export function toggleTheme() {
  const root = document.documentElement
  const next: Theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }
  if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return chooseTheme(next)
  root.classList.add('theming')
  doc.startViewTransition(() => chooseTheme(next)).finished.finally(() => root.classList.remove('theming'))
}
