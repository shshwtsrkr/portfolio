'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { TOPIC_LABEL, type Topic, type WorkPoint } from '@/lib/topics'
import { morph } from '@/lib/morph'
import { prefersStill } from '@/lib/flash'

/* Research map: every paper and project is a dot, grouped into topic islands. A faint thread links the work in
   date order (the research trajectory). Colour is never the only cue: islands carry text labels and the same
   items are listed in full on their pages. Hovering a dot marks its row on the page (and vice versa); clicking
   a dot (or a Recently row) grows it into that entry's card on its own page. */

const SPOT: Record<Topic, { at: [number, number]; spin: number }> = {
  text: { at: [0.27, 0.33], spin: 0.4 },
  medical: { at: [0.73, 0.3], spin: 2.1 },
  geo: { at: [0.73, 0.76], spin: 4.0 },
  other: { at: [0.27, 0.77], spin: 5.3 },
}
const ORDER: Topic[] = ['text', 'medical', 'geo', 'other']
const W = 440, H = 340
const GOLDEN = 2.39996
// The fly-in plays once per visit; coming back to the home page shows the map already settled.
let played = false

export default function ResearchMap({ points }: { points: WorkPoint[] }) {
  const router = useRouter()
  const lastPointer = useRef<string>('mouse')
  const [active, setActive] = useState<string | null>(null)
  const [focusKey, setFocusKey] = useState<string | null>(null)
  const [still] = useState(() => played)
  useEffect(() => { played = true }, [])

  const layout = useMemo(() => {
    const placed = new Map<string, { x: number; y: number; cx: number; cy: number }>()
    const islands = ORDER.flatMap(topic => {
      const items = points.filter(p => p.topic === topic).sort((a, b) => a.sort.localeCompare(b.sort))
      if (!items.length) return []
      const [fx, fy] = SPOT[topic].at
      const cx = fx * W, cy = fy * H
      let reach = 0
      items.forEach((p, i) => {
        const r = i === 0 ? 0 : 17 + 16 * Math.sqrt(i)
        const a = i * GOLDEN + SPOT[topic].spin
        reach = Math.max(reach, r)
        placed.set(p.key, { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) * 0.85, cx, cy })
      })
      return [{ topic, cx, cy, r: reach + 30, count: items.length }]
    })
    const chrono = [...points].sort((a, b) => a.sort.localeCompare(b.sort))
    // Smooth thread through the work in date order (Catmull-Rom → cubic Bézier).
    const pts = chrono.map(p => placed.get(p.key)!)
    let d = pts.length ? `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}` : ''
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
    }
    return { placed, islands, thread: d, first: chrono[0], last: chrono[chrono.length - 1] }
  }, [points])

  /* Open an entry on its page. The dot (or row) becomes a stand-in named `work-morph`; the list page names the
     target card the same while it commits, and the view transition grows one into the other. */
  const open = (href: string, from?: Element | null) => {
    setActive(null)
    const id = href.split('#')[1]
    if (from && id && !prefersStill()) {
      let source = from as HTMLElement
      if (from instanceof SVGElement) {
        // SVG shapes can't carry a view-transition-name, so a dot gets an HTML stand-in at the same spot.
        const r = from.getBoundingClientRect()
        const ghost = document.createElement('div')
        ghost.className = 'morph-ghost'
        ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:${getComputedStyle(from).getPropertyValue('--t')}`
        document.body.appendChild(ghost)
        morph.ghost = ghost
        source = ghost
        setTimeout(() => { if (morph.ghost === ghost) { ghost.remove(); morph.ghost = null } }, 3000)
      }
      source.style.viewTransitionName = 'work-morph'
      morph.target = id
    }
    router.push(href, { scroll: false, transitionTypes: ['work-open'] })
  }
  const openRef = useRef(open)
  useEffect(() => { openRef.current = open })

  /* Two-way link with the rows on the page (anything with data-work): hovering a row lights its dot, hovering a
     dot marks its row. Real mouse movement only: browsers send a zero-distance pointermove when content scrolls
     under a resting cursor, which used to light whatever row ended up under it. Scrolling clears it. */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || (!e.movementX && !e.movementY)) return
      const t = e.target as HTMLElement
      if (t.closest?.('.rmap')) return
      setActive(t.closest?.<HTMLElement>('[data-work]')?.dataset.work || null)
    }
    const clear = () => setActive(null)
    const onClick = (e: MouseEvent) => {
      const row = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[data-morph]')
      if (!row || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      e.preventDefault()
      openRef.current(row.getAttribute('href')!, row)
    }
    document.addEventListener('pointermove', onMove)
    document.addEventListener('click', onClick)
    window.addEventListener('scroll', clear, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('click', onClick)
      window.removeEventListener('scroll', clear)
    }
  }, [])
  useEffect(() => {
    document.querySelectorAll<HTMLElement>('main [data-work]').forEach(r => r.classList.toggle('is-linked', r.dataset.work === active))
  }, [active])

  const shown = active ?? focusKey
  const hot = shown ? points.find(p => p.key === shown) : undefined
  const hotPos = hot ? layout.placed.get(hot.key) : undefined
  const year = (p?: WorkPoint) => p?.sort.slice(0, 4)

  if (!points.length) return null

  return (
    <figure className="rmap" data-has-active={!!hot} data-still={still || undefined}>
      <figcaption className="rmap-head">
        <span className="rmap-hint">Every paper (●) and project (○) by topic, joined in date order. <span className="hint-hover">Hover a dot to see it; click to open it.</span><span className="hint-touch">Tap a dot to see it; tap again to open it.</span></span>
      </figcaption>
      <div className="rmap-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Research map of papers and projects by topic">
          <defs>
            <pattern id="rmap-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" className="rmap-grid-dot" /></pattern>
            {ORDER.map(t => (
              <radialGradient key={t} id={`rmap-halo-${t}`}>
                <stop offset="0%" className={`halo-stop t-${t}`} stopOpacity="0.16" />
                <stop offset="70%" className={`halo-stop t-${t}`} stopOpacity="0.06" />
                <stop offset="100%" className={`halo-stop t-${t}`} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>
          <rect width={W} height={H} fill="url(#rmap-grid)" />

          {layout.islands.map((isl, i) => (
            <g key={isl.topic} className={`rmap-island t-${isl.topic}`} data-dim={!!hot && hot.topic !== isl.topic} style={{ '--i': i } as React.CSSProperties}>
              <circle cx={isl.cx} cy={isl.cy} r={isl.r} fill={`url(#rmap-halo-${isl.topic})`} className="rmap-halo" style={{ transformOrigin: `${isl.cx}px ${isl.cy}px` }} />
              <text x={isl.cx} y={Math.max(14, isl.cy - isl.r - 2)} textAnchor="middle" className="rmap-label">
                {TOPIC_LABEL[isl.topic]}<tspan className="rmap-count" dx="5">{isl.count}</tspan>
              </text>
            </g>
          ))}

          <path d={layout.thread} className="rmap-thread" pathLength={1} />
          {layout.first && layout.last && layout.first.key !== layout.last.key && (
            <>
              <text {...yearAt(layout.placed.get(layout.first.key)!)} className="rmap-year">{year(layout.first)}</text>
              <text {...yearAt(layout.placed.get(layout.last.key)!)} className="rmap-year">{year(layout.last)}</text>
            </>
          )}

          {hot && hotPos && points.filter(p => p.topic === hot.topic && p.key !== hot.key).map(p => {
            const q = layout.placed.get(p.key)!
            return <line key={p.key} x1={hotPos.x} y1={hotPos.y} x2={q.x} y2={q.y} className={`rmap-link t-${hot.topic}`} />
          })}

          {points.map((p, i) => {
            const pos = layout.placed.get(p.key)!
            const isHot = hot?.key === p.key
            return (
              <a key={p.key} href={p.href} className={`rmap-pt t-${p.topic}`} data-kind={p.kind} data-hot={isHot} data-dim={!!hot && !isHot}
                aria-label={`${p.kind === 'paper' ? 'Paper' : 'Project'}: ${p.title} (${p.meta}) — ${TOPIC_LABEL[p.topic]}`}
                style={{ '--x': `${pos.x}px`, '--y': `${pos.y}px`, '--cx': `${pos.cx}px`, '--cy': `${pos.cy}px`, '--d': i } as React.CSSProperties}
                onPointerDown={e => { lastPointer.current = e.pointerType }}
                onPointerMove={e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY) && active !== p.key) setActive(p.key) }}
                onPointerLeave={e => { if (e.pointerType === 'mouse' && active === p.key) setActive(null) }}
                onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setFocusKey(p.key) }}
                onBlur={() => setFocusKey(null)}
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                  e.preventDefault()
                  // Touch: first tap previews, second tap opens.
                  if (lastPointer.current !== 'mouse' && active !== p.key) return setActive(p.key)
                  open(p.href, e.currentTarget.querySelector('.rmap-dot'))
                }}>
                <circle r="16" className="rmap-hit" />
                <g className="rmap-float">
                  <circle r="13" className="rmap-pulse" />
                  <circle r={p.kind === 'paper' ? 7 : 6} className="rmap-dot" />
                </g>
              </a>
            )
          })}
        </svg>

        {hot && hotPos && (
          <div className="rmap-tip" role="status" data-side={hotPos.x > W * 0.66 ? 'left' : hotPos.x < W * 0.34 ? 'right' : 'center'}
            style={{ left: `${(hotPos.x / W) * 100}%`, top: `${(hotPos.y / H) * 100}%` }}>
            <span className="rmap-tip-meta"><i className={`rmap-key t-${hot.topic}`} data-kind={hot.kind} />{hot.kind === 'paper' ? 'Paper' : 'Project'} · {hot.meta}</span>
            <span className="rmap-tip-title">{hot.title}</span>
          </div>
        )}
      </div>
      <ul className="rmap-legend" aria-label="Legend">
        {layout.islands.map(isl => <li key={isl.topic}><i className={`rmap-key t-${isl.topic}`} data-kind="paper" />{TOPIC_LABEL[isl.topic]}</li>)}
        <li className="rmap-shape"><i className="rmap-key t-other" data-kind="paper" />paper</li>
        <li className="rmap-shape"><i className="rmap-key t-other" data-kind="project" />project</li>
      </ul>
    </figure>
  )
}

// Year labels sit just outside their point, pushed away from the plot centre so they never cover a dot.
function yearAt(p: { x: number; y: number }) {
  const right = p.x > W / 2
  return { x: p.x + (right ? 12 : -12), y: p.y + 18, textAnchor: right ? 'start' : 'end' } as const
}
