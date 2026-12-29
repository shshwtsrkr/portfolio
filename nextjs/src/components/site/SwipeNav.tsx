'use client'

import { useEffect, useMemo } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { NAV_LINKS, navDirection } from '@/lib/nav'

const EDGE_GUARD_PX = 24
const MIN_SWIPE_X = 68
const MAX_DRIFT_Y = 64
const MAX_DURATION_MS = 650

function isIgnoredTarget(target: EventTarget | null): boolean {
  let el = target instanceof HTMLElement ? target : null
  while (el && el !== document.body) {
    if (
      el.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT|PRE|CODE)$/.test(el.tagName) ||
      el.getAttribute('role') === 'slider'
    ) {
      return true
    }
    // Skip horizontally scrollable blocks (e.g. code/BibTeX panels or wide tables)
    if (el.scrollWidth > el.clientWidth + 6) {
      const ox = getComputedStyle(el).overflowX
      if (ox === 'auto' || ox === 'scroll') return true
    }
    el = el.parentElement
  }
  return false
}

/* Touch-only horizontal swipe navigation between top-level sections on mobile & tablet (<= 1024px).
   Desktop browsers (fine pointer / wide viewports) are completely untouched. Edge swipes (< 24px
   from screen edge) are ignored so native iOS/Android back-gesture navigation keeps working. */
export default function SwipeNav({ showWriting }: { showWriting: boolean }) {
  const pathname = usePathname()
  const router = useRouter()

  const routes = useMemo(
    () => NAV_LINKS.filter(l => showWriting || l.href !== '/blogs').map(l => l.href),
    [showWriting],
  )

  // Prefetch immediate neighbors on touch viewports so swipes transition instantaneously
  useEffect(() => {
    if (window.innerWidth > 1024 || navigator.maxTouchPoints <= 0) return
    const idx = routes.indexOf(pathname)
    if (idx < 0) return
    if (idx > 0) router.prefetch(routes[idx - 1])
    if (idx < routes.length - 1) router.prefetch(routes[idx + 1])
  }, [pathname, routes, router])

  useEffect(() => {
    let startX = 0
    let startY = 0
    let startTime = 0
    let tracking = false

    const isTouchViewport = () =>
      window.innerWidth <= 1024 && (navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches)

    const onStart = (e: TouchEvent) => {
      tracking = false
      if (!isTouchViewport()) return
      if (e.touches.length !== 1) return
      if (document.querySelector('dialog[open]')) return
      if (isIgnoredTarget(e.target)) return

      const t = e.touches[0]
      if (t.clientX < EDGE_GUARD_PX || t.clientX > window.innerWidth - EDGE_GUARD_PX) return

      startX = t.clientX
      startY = t.clientY
      startTime = performance.now()
      tracking = true
    }

    const onMove = (e: TouchEvent) => {
      if (!tracking) return
      if (e.touches.length !== 1) {
        tracking = false
        return
      }
      const dy = Math.abs(e.touches[0].clientY - startY)
      if (dy > MAX_DRIFT_Y) tracking = false
    }

    const onEnd = (e: TouchEvent) => {
      if (!tracking) return
      tracking = false
      const t = e.changedTouches[0]
      if (!t) return

      const dx = t.clientX - startX
      const dy = t.clientY - startY
      const dt = performance.now() - startTime

      if (dt > MAX_DURATION_MS) return
      if (Math.abs(dx) < MIN_SWIPE_X) return
      if (Math.abs(dx) < Math.abs(dy) * 1.8) return

      // On a paper detail page (/research/[slug]), swipe right goes back to /research
      if (pathname.startsWith('/research/') && dx > 0) {
        router.push('/research', { scroll: false, transitionTypes: ['nav-back'] })
        return
      }

      const idx = routes.indexOf(pathname)
      if (idx < 0) return

      const nextIdx = dx < 0 ? idx + 1 : idx - 1
      if (nextIdx < 0 || nextIdx >= routes.length) return

      const nextHref = routes[nextIdx]
      router.push(nextHref, { scroll: false, transitionTypes: navDirection(pathname, nextHref) })
    }

    const onCancel = () => { tracking = false }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    window.addEventListener('touchcancel', onCancel, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onCancel)
    }
  }, [pathname, routes, router])

  return null
}
