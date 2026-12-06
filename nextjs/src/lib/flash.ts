// Resolves once the element exists (a navigation commits a moment after the URL changes).
export function waitForId(id: string, tries = 60): Promise<HTMLElement | null> {
  return new Promise(resolve => {
    const look = (n: number) => {
      const el = document.getElementById(id)
      if (el || n <= 0) return resolve(el)
      setTimeout(() => look(n - 1), 16)
    }
    look(tries)
  })
}

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Brings an entry into view and briefly outlines it, so a visitor arriving from the map or search sees where they landed. */
export function flash(el: HTMLElement, scroll = true) {
  window.dispatchEvent(new CustomEvent('reveal-item', { detail: el.id }))
  if (scroll) el.scrollIntoView({ block: 'center', behavior: prefersStill() ? 'auto' : 'smooth' })
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash')
}
