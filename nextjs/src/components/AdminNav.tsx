'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import BrandMark, { type BrandSprite } from '@/components/site/BrandMark'
import UtilityIcon from '@/components/site/UtilityIcon'
import PixelIcon, { type SpriteName } from '@/components/site/PixelIcon'
import { createClient } from '@/lib/supabase'
import { toggleTheme } from '@/lib/theme'
import { scrollToTop } from '@/lib/scroll'

const BND_CYCLE: BrandSprite[] = ['mask', 'squint', 'quirk']
const BYTE_BITS = [1, 1, 0, 1, 1, 0, 1, 1]
const BIT_PX = 2
const BYTE_DURATION_MS = 320

type Span = { start: number; end: number }

const TABS: Array<{ n: number; label: string; short: string; href: string; sprite: SpriteName }> = [
  { n: 1, label: 'Profile', short: 'Profile', href: '/admin/profile', sprite: 'user' },
  { n: 2, label: 'Research', short: 'Papers', href: '/admin/publications', sprite: 'papers' },
  { n: 3, label: 'Work', short: 'Work', href: '/admin/experience', sprite: 'work' },
  { n: 4, label: 'Projects', short: 'Code', href: '/admin/projects', sprite: 'code' },
  { n: 5, label: 'Certs', short: 'Certs', href: '/admin/certifications', sprite: 'cert' },
  { n: 6, label: 'Blogs', short: 'Blogs', href: '/admin/blogs', sprite: 'notes' },
]

const readTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light') as 'light' | 'dark'
function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

/* Sticky top bar matching the public site's Nav.tsx:
   - Left: 16×16 expressive BrandMark + "admin" label (clicks back to /admin & cycles shutter frame)
   - Center/Right: 6 mono tabs with gliding hover wash + 60fps 2px byte-stream vermilion underline
   - Utilities: Open site (new tab), Moon/Sun circular-wipe theme toggle, Sign out
   - Zero native title="..." hover tooltips; 0–6 & T keyboard shortcuts; mobile bottom bar with tap animations */
export default function AdminNav({ devMode }: { devMode?: boolean }) {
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

  const currentHref = pendingHref ?? pathname
  const activeTabHref = TABS.find(t => currentHref === t.href || currentHref.startsWith(`${t.href}/`))?.href ?? null
  const active = TABS.findIndex(t => t.href === activeTabHref)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingHref(null)
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
    }
  }, [pathname])

  const measureSpan = useCallback((href: string): Span | null => {
    const container = linksRef.current
    if (!container) return null
    const el = container.querySelector<HTMLAnchorElement>(`[data-href="${href}"]`)
    if (!el) return null
    const pad = 9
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
      const bitTick = Math.floor((now - startTime) / 44)

      ctx.clearRect(0, 0, ctx.canvas.width, 1)
      ctx.fillStyle = accent

      if (p >= 1) {
        spanRef.current = target
        if (target) ctx.fillRect(target.start, 0, Math.max(1, target.end - target.start), 1)
        return
      }

      if (from && target) {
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
        const len = target.end - target.start
        const filled = Math.round(len * (1 - Math.pow(1 - p, 2.8)))
        for (let i = 0; i < filled; i++) {
          const x = target.start + i
          if (i < filled - 3 || BYTE_BITS[(i + bitTick) & 7]) ctx.fillRect(x, 0, 1, 1)
        }
      } else if (from) {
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
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target) || document.querySelector('dialog[open]')) return
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault()
        toggleTheme()
        return
      }
      if (e.key === '0') {
        if (pathname === '/admin') return
        e.preventDefault()
        setPendingHref('/admin')
        router.push('/admin', { scroll: false })
        return
      }
      const tab = TABS.find(t => String(t.n) === e.key)
      if (!tab || tab.href === pathname) return
      e.preventDefault()
      setPendingHref(tab.href)
      router.push(tab.href, { scroll: false })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pathname, router])

  const signOut = async () => {
    if (!devMode) await createClient().auth.signOut()
    router.push('/login')
  }

  return (
    <header className="a-topbar">
      <a className="a-skip" href="#admin-main">Skip to content</a>

      <Link
        href="/admin"
        scroll={false}
        className={`a-brand-link${currentHref !== '/admin' ? ' is-subpage' : ''}${brandSprite !== 'mask' ? ' is-bnd' : ''}`}
        aria-current={currentHref === '/admin' ? 'page' : undefined}
        aria-label={currentHref === '/admin' ? 'Admin overview' : 'Admin — Back to overview'}
        onMouseEnter={() => prefetchRoute('/admin')}
        onFocus={() => prefetchRoute('/admin')}
        onClick={e => {
          setBrandSprite(prev => BND_CYCLE[(BND_CYCLE.indexOf(prev) + 1) % BND_CYCLE.length])
          if (pathname === '/admin') {
            e.preventDefault()
            scrollToTop()
          } else {
            setPendingHref('/admin')
          }
        }}
      >
        <span className="a-brand-back" aria-hidden="true">←</span>
        <span className="a-brand-mark" aria-hidden="true">
          <BrandMark variant={brandSprite} size={20} />
        </span>
        <span className="a-brand-name">admin</span>
      </Link>

      <div className="a-nav-right">
        <nav
          ref={linksRef}
          className="a-nav-links"
          aria-label="Admin sections"
          style={{ '--active': active, '--count': TABS.length } as React.CSSProperties}
          data-active={active >= 0}
          onMouseLeave={clearHover}
        >
          <span ref={hoverRef} className="a-nav-hover-bg" aria-hidden="true" />
          {TABS.map(t => {
            const isCurrent = activeTabHref === t.href
            return (
              <Link
                key={t.href}
                href={t.href}
                scroll={false}
                data-href={t.href}
                className="a-nav-link"
                aria-current={isCurrent ? 'page' : undefined}
                aria-keyshortcuts={String(t.n)}
                onMouseEnter={e => {
                  moveHover(e.currentTarget)
                  prefetchRoute(t.href)
                }}
                onFocus={() => prefetchRoute(t.href)}
                onClick={() => {
                  setTappedHref(prev => ({ href: t.href, n: (prev?.n ?? 0) + 1 }))
                  if (t.href !== pathname) setPendingHref(t.href)
                }}
              >
                <span
                  key={tappedHref?.href === t.href ? tappedHref.n : 0}
                  className={`a-ico-mobile${tappedHref?.href === t.href ? ' is-tapped' : ''}`}
                >
                  <PixelIcon name={t.sprite} size={13} />
                </span>
                <span className="a-nav-label-full">{t.label}</span>
                <span className="a-nav-label-short">{t.short}</span>
              </Link>
            )
          })}
          <canvas ref={canvasRef} className="a-nav-underline-canvas" aria-hidden="true" />
          <span className="a-mobile-marker" aria-hidden="true" />
        </nav>

        <div className="a-top-utils">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="a-util-btn"
            aria-label="Open public portfolio in new tab"
          >
            <PixelIcon name="link" size={13} />
          </a>

          <button
            type="button"
            className="a-util-btn"
            onClick={e => toggleTheme({ clientX: e.clientX, clientY: e.clientY })}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <UtilityIcon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>

          <button
            type="button"
            className="a-util-btn"
            onClick={signOut}
            aria-label="Sign out"
          >
            <PixelIcon name="logout" size={13} />
          </button>
        </div>
      </div>
    </header>
  )
}
