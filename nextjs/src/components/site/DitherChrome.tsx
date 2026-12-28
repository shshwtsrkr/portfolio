'use client'

import { useEffect, useRef } from 'react'

// 8×8 ordered Bayer threshold matrix (0..63)
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
]
const threshold = (x: number, y: number) => (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64

function parseRgba(color: string): [number, number, number, number] {
  const probe = document.createElement('canvas').getContext('2d')
  if (!probe) return [120, 118, 110, 1]
  probe.fillStyle = '#000'
  probe.fillStyle = color || '#000'
  const s = probe.fillStyle
  if (s.startsWith('#')) {
    return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16), 1]
  }
  const m = s.match(/[\d.]+/g) || ['0', '0', '0', '1']
  return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]
}

function makeSeededNoise(seed: number) {
  const perm = new Uint8Array(512)
  let s = seed >>> 0
  for (let i = 0; i < 256; i++) perm[i] = i
  for (let i = 255; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0
    const j = s % (i + 1)
    const tmp = perm[i]
    perm[i] = perm[j]
    perm[j] = tmp
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i]
  const h = (x: number, y: number) => perm[(perm[x & 255] + y) & 511] / 255
  const fade = (t: number) => t * t * (3 - 2 * t)
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y)
    const xf = x - xi, yf = y - yi
    const u = fade(xf), v = fade(yf)
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1)
    return a + (b - a) * u + (c + (d - c) * u - (a + (b - a) * u)) * v
  }
  return (x: number, y: number) => 0.65 * noise(x, y) + 0.35 * noise(x * 2.1, y * 2.1)
}

/* Generates a theme-aware 8×8 Bayer dither loading tile (--bit-dither-tile) and renders a restrained,
   44px ordered-dither horizon strip grounding the bottom edge of the sheet. Decoration never touches media. */
export default function DitherChrome() {
  const stripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement

    const drawHorizon = () => {
      const host = stripRef.current
      if (!host) return
      const px = 2
      const cw = Math.ceil(host.clientWidth / px)
      const ch = Math.ceil(host.clientHeight / px)
      if (!cw || !ch) return

      const ink = parseRgba(getComputedStyle(root).getPropertyValue('--dither-horizon').trim() || 'rgba(22,22,20,0.2)')
      const canvas = host.querySelector('canvas') || host.appendChild(document.createElement('canvas'))
      canvas.width = cw
      canvas.height = ch
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const layer = ctx.createImageData(cw, ch)
      const d = layer.data
      const fbm = makeSeededNoise(19)

      for (let y = 0; y < ch; y++) {
        const t = y / Math.max(1, ch - 1)
        for (let x = 0; x < cw; x++) {
          const n = fbm(x * 0.042, y * 0.095) - 0.5
          const density = t * 1.45 - 0.28 + n * 0.78 * (1 - t * 0.65)
          if (density > threshold(x, y)) {
            const idx = (y * cw + x) * 4
            d[idx] = ink[0]
            d[idx + 1] = ink[1]
            d[idx + 2] = ink[2]
            d[idx + 3] = Math.round(255 * ink[3])
          }
        }
      }
      ctx.putImageData(layer, 0, 0)
    }

    drawHorizon()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(drawHorizon) : null
    if (ro && stripRef.current) ro.observe(stripRef.current)
    const mo = new MutationObserver(drawHorizon)
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] })

    return () => {
      ro?.disconnect()
      mo.disconnect()
    }
  }, [])

  return <div ref={stripRef} className="dither-horizon" aria-hidden="true" />
}
