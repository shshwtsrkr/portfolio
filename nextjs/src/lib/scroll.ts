let activeRaf = 0

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

/** Smooth cubic ease-out scroll to the top (~220–420ms) that works reliably even when the OS
 *  downgrades native `behavior: 'smooth'` to an instant snap. Cancels immediately if the user
 *  actively scrolls with wheel, touch drag, or navigation keys. */
export function scrollToTop(duration = 420) {
  cancelAnimationFrame(activeRaf)
  const startY = window.scrollY || document.documentElement.scrollTop || 0
  if (startY <= 0) return

  const startTime = performance.now()
  const ms = Math.max(220, Math.min(duration, Math.round(220 + startY * 0.22)))

  const cancel = () => {
    cancelAnimationFrame(activeRaf)
    cleanup()
  }
  const onKey = (e: KeyboardEvent) => {
    if (SCROLL_KEYS.has(e.key)) cancel()
  }
  const cleanup = () => {
    window.removeEventListener('wheel', cancel)
    window.removeEventListener('touchmove', cancel)
    window.removeEventListener('keydown', onKey)
  }

  window.addEventListener('wheel', cancel, { passive: true })
  window.addEventListener('touchmove', cancel, { passive: true })
  window.addEventListener('keydown', onKey)

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / ms)
    const eased = 1 - Math.pow(1 - t, 3)
    const nextY = t >= 1 ? 0 : Math.round(startY * (1 - eased))
    window.scrollTo({ top: nextY, left: 0, behavior: 'instant' })
    if (t < 1) {
      activeRaf = requestAnimationFrame(step)
    } else {
      cleanup()
    }
  }

  activeRaf = requestAnimationFrame(step)
}
