'use client'

import { useEffect } from 'react'

/* Same-frame pointer-down press feedback: toggles `.is-pressed` on any `.bit-btn` / `.act` / `.hl-card`
   so the inner label depresses mechanically by 2px while the hit area itself never moves. */
export default function PressFeedback() {
  useEffect(() => {
    const clear = () => {
      document.querySelectorAll('.is-pressed').forEach(el => el.classList.remove('is-pressed'))
    }
    const onDown = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('.bit-btn, .act, .brand-link, .a-btn, .a-brand-link')
      if (target) target.classList.add('is-pressed')
    }
    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerup', clear, { passive: true })
    document.addEventListener('pointercancel', clear, { passive: true })
    document.addEventListener('dragstart', clear, { passive: true })
    window.addEventListener('blur', clear)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', clear)
      document.removeEventListener('pointercancel', clear)
      document.removeEventListener('dragstart', clear)
      window.removeEventListener('blur', clear)
    }
  }, [])

  return null
}
