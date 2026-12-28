'use client'

export type BrandSprite = 'mask' | 'squint' | 'quirk'

const PALETTE: Record<string, string> = {
  K: 'var(--spidey-ink)',      // crisp ink outline & eye rims
  R: 'var(--spidey-red)',      // Spider-Man suit red (matte muted crimson in dark mode)
  D: 'var(--spidey-red-dark)', // subtle dark crimson web-seam shading
  W: 'var(--spidey-eye)',      // expressive lenses (soft warm off-white in dark mode)
  B: 'var(--spidey-blue)',     // Final Swing / Brand New Day suit blue
  S: 'var(--spidey-blue-hi)',  // subtle blue collar highlight
}

// 16×16 3-frame expressive Tom Holland Spider-Man mask animation (only the mechanical shutter lenses move)
const GRIDS: Record<BrandSprite, string[]> = {
  mask: [
    '................',
    '.....KKKKKK.....',
    '...KKRRDDRRKK...',
    '..KRRRRDDRRRRK..',
    '..KRDRRRRRRDRK..',
    '.KRKKRRDDRRKKRK.',
    '.KKWKKRRRRKKWKK.',
    '.KKWWKKDDKKWWKK.',
    '.KKWWWKRRKWWWKK.',
    '.KRKWWKDDKWWKRK.',
    '..KRKKRRRRKKRK..',
    '..KRRRRDDRRRRK..',
    '...KKRRRRRRKK...',
    '..KBBKKRRKKBBK..',
    '.KBSBBRRRRBBBSK.',
    '................',
  ],
  squint: [
    '................',
    '.....KKKKKK.....',
    '...KKRRDDRRKK...',
    '..KRRRRDDRRRRK..',
    '..KRDRRRRRRDRK..',
    '.KRRRRRDDRRRRRK.',
    '.KKKKRRRRRRKKKK.',
    '.KKWWKKDDKKWWKK.',
    '.KRKWWKRRKWWKRK.',
    '.KRRKKKDDKKKRRK.',
    '..KRRRRRRRRRRK..',
    '..KRRRRDDRRRRK..',
    '...KKRRRRRRKK...',
    '..KBBKKRRKKBBK..',
    '.KBSBBRRRRBBBSK.',
    '................',
  ],
  quirk: [
    '................',
    '.....KKKKKK.....',
    '...KKRRDDRRKK...',
    '..KRRRRDDRRRRK..',
    '..KRDRRRRRRDRK..',
    '.KRKKRRDDRRRRRK.',
    '.KKWKKRRRRRKKKK.',
    '.KKWWKKDDKKWWKK.',
    '.KKWWWKRRKWWKRK.',
    '.KRKWWKDDKKKRRK.',
    '..KRKKRRRRRRRK..',
    '..KRRRRDDRRRRK..',
    '...KKRRRRRRKK...',
    '..KBBKKRRKKBBK..',
    '.KBSBBRRRRBBBSK.',
    '................',
  ],
}

/* Collapse all pixel runs of the same color into a single SVG <path> (~85% smaller DOM & HTML). */
function gridToPaths(rows: string[]) {
  const byFill = new Map<string, string[]>()
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y]
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const fill = PALETTE[ch]
      if (!fill) { x++; continue }
      let w = 1
      while (x + w < row.length && row[x + w] === ch) w++
      const list = byFill.get(fill) ?? []
      list.push(`M${x} ${y}h${w}v1h-${w}z`)
      byFill.set(fill, list)
      x += w
    }
  }
  return Array.from(byFill, ([fill, segs]) => ({ fill, d: segs.join('') }))
}

const SPRITE_PATHS: Record<BrandSprite, Array<{ fill: string; d: string }>> = {
  mask: gridToPaths(GRIDS.mask),
  squint: gridToPaths(GRIDS.squint),
  quirk: gridToPaths(GRIDS.quirk),
}

export default function BrandMark({
  variant = 'mask',
  size = 20,
}: {
  variant?: BrandSprite
  size?: number
}) {
  return (
    <svg
      className="brand-svg"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {SPRITE_PATHS[variant].map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} />
      ))}
    </svg>
  )
}
