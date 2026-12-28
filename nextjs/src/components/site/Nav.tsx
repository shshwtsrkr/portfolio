'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import PixelIcon, { type SpriteName } from '@/components/site/PixelIcon'
import BrandMark, { type BrandSprite } from '@/components/site/BrandMark'
import UtilityIcon from '@/components/site/UtilityIcon'
import { toggleTheme } from '@/lib/theme'
import { scrollToTop } from '@/lib/scroll'
import { NAV_LINKS, navDirection } from '@/lib/nav'
import { openSearch } from '@/lib/search-client'
import { warmSearch } from '@/components/site/Search'

const BND_CYCLE: BrandSprite[] = ['mask', 'squint', 'quirk']
// 8-bit deterministic packet pattern (1 = lit bit, 0 = gap) for the trailing byte shimmer
const BYTE_BITS = [1, 1, 0, 1, 1, 0, 1, 1]
const BIT_PX = 2
const BYTE_DURATION_MS = 320

type Span = { start: number; end: number }

const readTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light') as 'light' | 'dark'
function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

const SPRITE_FOR_ROUTE: Record<string, SpriteName> = {
  '/': 'home',
  '/publications': 'papers',
  '/projects': 'code',
  '/experience': 'work',
  '/blogs': 'notes',
}

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

/* Minimal sticky top bar: 16×16 Brand New Day pixel logo (Home) on the left; 4 clean route tabs
   (Research · Projects · Experience · Writing) with a gliding hover wash and an 8-bit byte-stream
   vermilion underline; and quiet borderless Search / Theme icon controls. */
export default function Nav({
  name,
  showWriting,
}: {
  name: string
  showWriting: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const theme = useSyncExternalStore(watchTheme, readTheme, () => 'light' as const)
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const [brandSprite, setBrandSprite] = useState<BrandSprite>('mask')
  const [tappedHref, setTappedHref] = useState<{ href: string; n: number } | null>(null)

  const linksRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoverRef = useRef<HTMLSpanElement>(null)
  const hasMeasuredRef = useRef(false)
  const hasHoveredRef = useRef(false)
  const prevPathRef = useRef(pathname)
  const spanRef = useRef<Span | null>(null)
  const rafRef = useRef<number>(0)
  const prefetchedRef = useRef<Set<string>>(new Set())

  const prefetchRoute = useCallback((href: string) => {
    if (href === pathname || prefetchedRef.current.has(href)) return
    prefetchedRef.current.add(href)
    router.prefetch(href)
  }, [pathname, router])

  const allLinks = useMemo(
    () => NAV_LINKS.filter(l => showWriting || l.href !== '/blogs'),
    [showWriting],
  )
  const tabLinks = useMemo(
    () => allLinks.filter(l => l.href !== '/'),
    [allLinks],
  )

  const currentHref = pendingHref ?? pathname
  const matchesTab = (tabHref: string, path: string) =>
    path === tabHref || (tabHref !== '/' && path.startsWith(`${tabHref}/`))
  const activeTabHref = tabLinks.find(l => matchesTab(l.href, currentHref))?.href ?? null
  const active = tabLinks.findIndex(l => l.href === activeTabHref)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingHref(null)
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        requestAnimationFrame(() => {
          if (!window.location.hash && window.scrollY > 0) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
          }
        })
      }
    }
  }, [pathname])

  const measureSpan = useCallback((href: string): Span | null => {
    const container = linksRef.current
    if (!container) return null
    const el = container.querySelector<HTMLAnchorElement>(`[data-href="${href}"]`)
    if (!el) return null
    const pad = 10
    const start = Math.max(0, Math.round((el.offsetLeft + pad) / BIT_PX))
    const end = Math.max(start + 4, Math.round((el.offsetLeft + el.offsetWidth - pad) / BIT_PX))
    return { start, end }
  }, [])

  const syncCanvas = useCallback(() => {
    const container = linksRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return null
    const cw = Math.max(1, Math.ceil(container.offsetWidth / BIT_PX))
    if (canvas.width !== cw || canvas.height !== 1) {
      canvas.width = cw
      canvas.height = 1
    }
    return canvas.getContext('2d')
  }, [])

  const getAccent = useCallback(
    () => getComputedStyle(document.documentElement).getPropertyValue('--accent-main').trim() || '#C84B31',
    [],
  )

  const drawSolid = useCallback((span: Span | null) => {
    const ctx = syncCanvas()
    if (!ctx) return
    ctx.clearRect(0, 0, ctx.canvas.width, 1)
    if (!span) return
    ctx.fillStyle = getAccent()
    ctx.fillRect(span.start, 0, Math.max(1, span.end - span.start), 1)
  }, [getAccent, syncCanvas])

  const animateUnderline = useCallback((instant = false) => {
    cancelAnimationFrame(rafRef.current)
    const target = activeTabHref ? measureSpan(activeTabHref) : null
    const from = spanRef.current

    if (instant || (!from && !target)) {
      spanRef.current = target
      drawSolid(target)
      return
    }

    if (from && target && from.start === target.start && from.end === target.end) {
      drawSolid(target)
      return
    }

    const startTime = performance.now()
    const accent = getAccent()

    const tick = (now: number) => {
      const ctx = syncCanvas()
      if (!ctx) return
      const p = Math.min(1, (now - startTime) / BYTE_DURATION_MS)
      // Gentle bit-tick index (~22Hz) strictly for trailing pixel sparkle while motion glides at 60fps
      const bitTick = Math.floor((now - startTime) / 44)

      ctx.clearRect(0, 0, ctx.canvas.width, 1)
      ctx.fillStyle = accent

      if (p >= 1) {
        spanRef.current = target
        if (target) ctx.fillRect(target.start, 0, Math.max(1, target.end - target.start), 1)
        return
      }

      if (from && target) {
        // Silky 60fps quintic glide with crisp 2px pixel-bit byte tail
        const movingRight = target.start >= from.start
        const lead = 1 - Math.pow(1 - p, 3.2)
        const trail = 1 - Math.pow(1 - p, 1.85)
        const curStart = Math.round(from.start + (target.start - from.start) * (movingRight ? trail : lead))
        const curEnd = Math.round(from.end + (target.end - from.end) * (movingRight ? lead : trail))
        const lo = Math.min(curStart, curEnd)
        const hi = Math.max(curStart, curEnd)
        const len = Math.max(1, hi - lo)

        for (let x = lo; x < hi; x++) {
          const u = movingRight ? (x - lo) / len : (hi - 1 - x) / len
          if (p > 0.82 || u > 0.42) {
            ctx.fillRect(x, 0, 1, 1)
          } else if (u > 0.16) {
            if (BYTE_BITS[(x + bitTick) & 7]) ctx.fillRect(x, 0, 1, 1)
          } else if ((x + bitTick) % 2 === 0) {
            ctx.fillRect(x, 0, 1, 1)
          }
        }
      } else if (target) {
        // Materializing from Home: smooth left-to-right bit stream
        const len = target.end - target.start
        const filled = Math.round(len * (1 - Math.pow(1 - p, 2.8)))
        for (let i = 0; i < filled; i++) {
          const x = target.start + i
          if (i < filled - 3 || BYTE_BITS[(i + bitTick) & 7]) ctx.fillRect(x, 0, 1, 1)
        }
      } else if (from) {
        // Returning to Home: smooth inward bit dissolve
        const len = from.end - from.start
        const keep = Math.round(len * (1 - Math.pow(p, 1.4)))
        const inset = Math.floor((len - keep) / 2)
        for (let i = 0; i < keep; i++) {
          const x = from.start + inset + i
          if (p < 0.25 || BYTE_BITS[(x + bitTick) & 7]) ctx.fillRect(x, 0, 1, 1)
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [activeTabHref, drawSolid, getAccent, measureSpan, syncCanvas])

  const moveHover = useCallback((el: HTMLAnchorElement) => {
    const bg = hoverRef.current
    if (!bg) return
    const first = !hasHoveredRef.current
    hasHoveredRef.current = true
    if (first) bg.style.transition = 'opacity 140ms ease-out'
    bg.style.width = `${el.offsetWidth}px`
    bg.style.transform = `translateX(${el.offsetLeft}px)`
    bg.style.opacity = '1'
    if (first) {
      void bg.offsetWidth
      bg.style.transition = ''
    }
  }, [])

  const clearHover = useCallback(() => {
    hasHoveredRef.current = false
    if (hoverRef.current) hoverRef.current.style.opacity = '0'
  }, [])

  useLayoutEffect(() => {
    const instant = !hasMeasuredRef.current
    hasMeasuredRef.current = true
    animateUnderline(instant)
    return () => cancelAnimationFrame(rafRef.current)
  }, [animateUnderline])

  useEffect(() => {
    const snap = () => {
      const next = activeTabHref ? measureSpan(activeTabHref) : null
      spanRef.current = next
      drawSolid(next)
    }
    window.addEventListener('resize', snap)
    document.fonts?.ready.then(snap)
    const mo = new MutationObserver(snap)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      window.removeEventListener('resize', snap)
      mo.disconnect()
    }
  }, [activeTabHref, drawSolid, measureSpan])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || document.querySelector('dialog[open]')) return
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault()
        toggleTheme()
        return
      }
      const link = allLinks.find(l => String(l.n) === e.key)
      if (!link || link.href === pathname) return
      e.preventDefault()
      setPendingHref(link.href)
      router.push(link.href, { scroll: false, transitionTypes: navDirection(pathname, link.href) })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [allLinks, pathname, router])

  return (
    <header className="top-bar">
      <a className="skip-link" href="#main">Skip to content</a>

      <Link
        href="/"
        scroll={false}
        className={`brand-link${currentHref !== '/' ? ' is-subpage' : ''}${brandSprite !== 'mask' ? ' is-bnd' : ''}`}
        aria-current={currentHref === '/' ? 'page' : undefined}
        aria-label={currentHref === '/' ? name : `${name} — Back to Home`}
        transitionTypes={navDirection(pathname, '/')}
        onMouseEnter={() => prefetchRoute('/')}
        onFocus={() => prefetchRoute('/')}
        onClick={e => {
          setBrandSprite(prev => BND_CYCLE[(BND_CYCLE.indexOf(prev) + 1) % BND_CYCLE.length])
          if (pathname === '/') {
            e.preventDefault()
            if (window.location.hash) window.history.replaceState(window.history.state, '', '/')
            scrollToTop()
          } else {
            setPendingHref('/')
          }
        }}
      >
        <span className="brand-back" aria-hidden="true">←</span>
        <span className="brand-mark" aria-hidden="true">
          <BrandMark variant={brandSprite} size={20} />
        </span>
        <span className="brand-name">{name.toLowerCase()}</span>
      </Link>

      <div className="nav-right">
        <nav
          ref={linksRef}
          className="nav-links"
          aria-label="Primary"
          style={{ '--active': active, '--count': tabLinks.length } as React.CSSProperties}
          data-active={active >= 0}
          onMouseLeave={clearHover}
        >
          <span ref={hoverRef} className="nav-hover-bg" aria-hidden="true" />
          {tabLinks.map(l => {
            const isCurrent = activeTabHref === l.href
            const sprite = SPRITE_FOR_ROUTE[l.href] || 'home'
            return (
              <Link
                key={l.href}
                href={l.href}
                scroll={false}
                data-href={l.href}
                className="nav-link"
                aria-current={isCurrent ? 'page' : undefined}
                transitionTypes={navDirection(pathname, l.href)}
                aria-keyshortcuts={String(l.n)}
                onMouseEnter={e => {
                  moveHover(e.currentTarget)
                  prefetchRoute(l.href)
                }}
                onFocus={() => prefetchRoute(l.href)}
                onClick={() => {
                  setTappedHref(prev => ({ href: l.href, n: (prev?.n ?? 0) + 1 }))
                  if (l.href !== pathname) setPendingHref(l.href)
                }}
              >
                <span
                  key={tappedHref?.href === l.href ? tappedHref.n : 0}
                  className={`nav-ico-mobile${tappedHref?.href === l.href ? ' is-tapped' : ''}`}
                >
                  <PixelIcon name={sprite} size={14} />
                </span>
                <span className="nav-label-full">{l.label}</span>
                <span className="nav-label-short">{l.short}</span>
              </Link>
            )
          })}
          <canvas ref={canvasRef} className="nav-underline-canvas" aria-hidden="true" />
          <span className="mobile-marker" aria-hidden="true" />
        </nav>

        <div className="top-utils">
          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => openSearch()}
            onPointerEnter={warmSearch}
            onFocus={warmSearch}
            aria-label="Search the site"
            aria-keyshortcuts="/ Control+K Meta+K"
          >
            <UtilityIcon name="search" size={16} />
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            onClick={e => toggleTheme({ clientX: e.clientX, clientY: e.clientY })}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <UtilityIcon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
