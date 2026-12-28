'use client'

export type UtilitySprite = 'search' | 'moon' | 'sun'

const PALETTE: Record<string, string> = {
  K: 'var(--ink-secondary)',
  G: 'var(--util-glass)',
  H: 'var(--util-glass-shade)',
  W: '#FFFFFF',
  A: 'var(--accent-main)',
  M: '#4B5A84',
  L: '#7B8EC0',
  S: '#E2A83B',
  Y: '#F8D57E',
  Q: '#D69F42',
  E: '#EBD38E',
  O: '#B86E34',
  R: 'var(--accent-main)',
}

const GRIDS: Record<UtilitySprite, string[]> = {
  search: [
    '................',
    '....KKKK........',
    '..KKGGGGKK......',
    '..KGWWGGGK......',
    '.KGWGGGGGGK.....',
    '.KGGGGGGGGK.....',
    '.KGGGGGGGGK.....',
    '.KGGGGGGHGK.....',
    '..KGGGGHHK......',
    '..KKGGHHKK......',
    '....KKKK.KK.....',
    '..........KAK...',
    '...........KAK..',
    '............KAK.',
    '.............KK.',
    '................',
  ],
  moon: [
    '................',
    '......MMM.......',
    '....MMLL........',
    '...MMLL.....S...',
    '..MMLL.....SYS..',
    '..MLL.......S...',
    '.MMLL...........',
    '.MMLL...........',
    '.MMLL...........',
    '.MMLL...........',
    '..MLLL..........',
    '..MMLLL.....M...',
    '...MMLLLLLMM....',
    '....MMMMMMM.....',
    '......MMM.......',
    '................',
  ],
  sun: [
    '................',
    '.......RR.......',
    '.......RR.......',
    '...R........R...',
    '......QQQQ......',
    '.....QEEQQO.....',
    '....QEQQQQOO....',
    '.RR.QQQQQQOO.RR.',
    '.RR.QQQQQQOO.RR.',
    '....QQQQQOOO....',
    '.....OQQOOO.....',
    '......OOOO......',
    '...R........R...',
    '.......RR.......',
    '.......RR.......',
    '................',
  ],
}

function gridToPaths(rows: string[]) {
  const byKey = new Map<string, { fill: string; cls?: string; segs: string[] }>()
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y]
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const fill = PALETTE[ch]
      if (!fill) { x++; continue }
      let w = 1
      while (x + w < row.length && row[x + w] === ch) w++
      const cls = ch === 'S' || ch === 'Y' ? 'util-star' : undefined
      const key = `${fill}|${cls ?? ''}`
      const entry = byKey.get(key) ?? { fill, cls, segs: [] }
      entry.segs.push(`M${x} ${y}h${w}v1h-${w}z`)
      byKey.set(key, entry)
      x += w
    }
  }
  return Array.from(byKey.values(), ({ fill, cls, segs }) => ({ fill, cls, d: segs.join('') }))
}

const PATHS: Record<UtilitySprite, Array<{ fill: string; cls?: string; d: string }>> = {
  search: gridToPaths(GRIDS.search),
  moon: gridToPaths(GRIDS.moon),
  sun: gridToPaths(GRIDS.sun),
}

export default function UtilityIcon({
  name,
  size = 16,
}: {
  name: UtilitySprite
  size?: number
}) {
  return (
    <svg
      className="px-ico util-ico"
      data-sprite={name}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name].map((p, i) => (
        <path key={i} className={p.cls} d={p.d} fill={p.fill} />
      ))}
    </svg>
  )
}
