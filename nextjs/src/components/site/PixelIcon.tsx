/* Hand-crafted 12×12 1-bit pixel SVG sprites rendered crisp on whole pixel boundaries,
   with bespoke alternate pixel frames (ALT_PATHS) that animate on button hover. */

export type SpriteName =
  | 'mark'
  | 'home'
  | 'papers'
  | 'code'
  | 'work'
  | 'notes'
  | 'cv'
  | 'scholar'
  | 'github'
  | 'linkedin'
  | 'x'
  | 'mail'
  | 'paper'
  | 'link'
  | 'quote'
  | 'abstract'
  | 'copy'
  | 'check'
  | 'search'
  | 'sun'
  | 'moon'
  | 'arrow'
  | 'down'
  | 'up'
  | 'plus'
  | 'edit'
  | 'trash'
  | 'eye'
  | 'eyeOff'
  | 'star'
  | 'starFill'
  | 'refresh'
  | 'save'
  | 'upload'
  | 'sparkle'
  | 'cert'
  | 'user'
  | 'logout'
  | 'close'

const PATHS: Record<SpriteName, string> = {
  // Architectural pixel monogram / square prism mark
  mark: 'M2 1h8v1h1v8h-1v1H2v-1H1V2h1V1zm1 2v2h4v1H4v1H3v2h6V7H5V6h3V5h1V3H3z',
  // Home (tiny house)
  home: 'M5 1h2v1h1v1h1v1h1v1h1v1H9v5H7V8H5v3H3V6H1V5h1V4h1V3h1V2h1V1z',
  // Papers / document stack
  papers: 'M2 1h6v1h1v1h1v8H2V1zm1 1v8h6V4H7V2H3zm1 3h4v1H4V5zm0 2h4v1H4V7z',
  // Code / terminal prompt >_
  code: 'M1 2h10v8H1V2zm1 1v6h8V3H2zm1 1h1v1h1v1H4v1H3V6h1V5H3V4zm3 3h3v1H6V7z',
  // Experience / briefcase
  work: 'M4 1h4v2h3v8H1V3h3V1zm1 1v1h2V2H5zM2 4v2h8V4H2zm0 3v3h8V7H6v1H5V7H2z',
  // Writing / pencil
  notes: 'M8 1h2v1h1v2h-1v1H9v1H8v1H7v1H6v1H5v1H2v-3h1V7h1V6h1V5h1V4h1V3h1V2h1V1zm0 2H7v1H6v1H5v1H4v1H3v2h2V8h1V7h1V6h1V5h1V3H8z',
  // CV / page with lines
  cv: 'M2 1h5v1h1v1h1v1h1v7H2V1zm1 1v8h6V5H6V2H3zm1 4h4v1H4V6zm0 2h3v1H4V8z',
  // Scholar / mortarboard cap
  scholar: 'M5 2h2v1h2v1h2v1H9v1H7v1H5V6H3V5H1V4h2V3h2V2zM3 7h6v2H8v1H4V9H3V7zm7-1h1v4h-1V6z',
  // GitHub / octo-bit silhouette
  github: 'M4 1h4v1h2v2h1v4h-1v2H8v1H7V9H5v2H4v-1H2V8H1V4h1V2h2V1zm0 2H3v1H2v3h1v1h1V7h4v1h1V7h1V4H9V3H8v1H4V3z',
  // LinkedIn / in grid
  linkedin: 'M1 1h10v10H1V1zm1 1v8h8V2H2zm1 1h1v1H3V3zm0 2h1v4H3V5zm2 0h3v1h1v3H8V6H6v3H5V5z',
  // X / pixel cross
  x: 'M1 2h2v1h1v1h1v1h2V4h1V3h1V2h2v1h-1v1H9v1H8v2h1v1h1v1h1v1H9V9H8V8H7V7H5v1H4v1H3v1H1V9h1V8h1V7h1V5H3V4H2V3H1V2z',
  // Mail / closed envelope
  mail: 'M1 2h10v8H1V2zm1 1v1h1v1h1v1h4V5h1V4h1V3H2zm0 2v4h8V5H9v1H8v1H4V6H3V5H2z',
  // Paper PDF sheet
  paper: 'M2 1h5v1h1v1h1v1h1v7H2V1zm1 1v8h6V5H6V2H3z',
  // External / DOI link
  link: 'M6 1h5v5h-1V3H9v1H8v1H7v1H6V5h1V4h1V3h1V2H6V1zM2 3h3v1H3v5h5V7h1v3H2V3z',
  // BibTeX quotes
  quote: 'M2 3h3v4H4v2H2V8h1V7H2V3zm5 0h3v4H9v2H7V8h1V7H7V3z',
  // Abstract / lines
  abstract: 'M1 2h10v1H1V2zm0 3h10v1H1V5zm0 3h7v1H1V8z',
  // Copy overlapping squares
  copy: 'M4 1h7v7H9V3H4V1zM1 4h7v7H1V4zm1 1v5h5V5H2z',
  // Checkmark
  check: 'M9 3h2v1h-1v1H9v1H8v1H7v1H6v1H4V8H3V7H2V6h2v1h1v1h1V7h1V6h1V5h1V4h1V3z',
  // Search magnifier
  search: 'M4 1h3v1h1v1h1v3H8v1h1v1h1v1h1v2H9v-1H8V9H7V8H4V7H3V6H2V3h1V2h1V1zm0 2v3h3V3H4z',
  // Sun
  sun: 'M5 1h2v1H5V1zM5 10h2v1H5v-1zM1 5h1v2H1V5zm9 0h1v2h-1V5zM2 2h1v1H2V2zm7 0h1v1H9V2zM2 9h1v1H2V9zm7 0h1v1H9V9zM4 4h4v4H4V4z',
  // Moon crescent
  moon: 'M5 1h3v1H6v1H5v2h1v2h2v1h2v1H8v1H4V9H3V8H2V4h1V3h1V2h1V1z',
  // Arrow right
  arrow: 'M6 2h1v1h1v1h1v1h1v2H9v1H8v1H7v1H6V9h1V8h1V7H2V5h6V4H7V3H6V2z',
  // Download / move down arrow
  down: 'M5 1h2v5h2v1H8v1H7v1H5V8H4V7H3V6h2V1zM2 10h8v1H2v-1z',
  // Move up arrow
  up: 'M5 2h2v1h1v1h1v1H7v5H5V5H3V4h1V3h1V2z',
  // Plus / add
  plus: 'M5 2h2v3h3v2H7v3H5V7H2V5h3V2z',
  // Edit / pencil
  edit: 'M8 1h2v1h1v2h-1v1H9v1H8v1H7v1H6v1H5v1H2v-3h1V7h1V6h1V5h1V4h1V3h1V2h1V1zm0 2H7v1H6v1H5v1H4v1H3v2h2V8h1V7h1V6h1V5h1V3H8z',
  // Trash bin
  trash: 'M4 1h4v1h2v1H2V2h2V1zM3 4h6v7H3V4zm1 1v5h1V5H4zm3 0v5h1V5H7z',
  // Eye (visible)
  eye: 'M4 3h4v1h2v1h1v2h-1v1H8v1H4V8H2V7H1V5h1V4h2V3zm0 1v1H2v2h2v1h4V7h2V5H8V4H4zm1 1h2v2H5V5z',
  // Eye off (hidden)
  eyeOff: 'M1 1h2v1h1v1h4v1h2v1h1v2h-1v1H9v1h1v1h1v1H9v-1H8V9H4V8H2V7H1V5h1V4h1V3H2V2H1V1zm3 3H3v1H2v2h2v1h3V7H6V6H5V5H4V4zm4 1v2h2V5H8z',
  // Star outline (pin highlight)
  star: 'M5 1h2v2h1v1h3v2H9v1H8v1h1v3H7v-1H5v1H3V8h1V7H3V6H1V4h3V3h1V1zm1 2H5v2H3v1h2v2H4v1h2V8h2v1H7V8h2V6H7V5H6V3z',
  // Star filled (pinned highlight)
  starFill: 'M5 1h2v2h1v1h3v2H9v1H8v1h1v3H7v-1H5v1H3V8h1V7H3V6H1V4h3V3h1V1z',
  // Refresh / sync cycle
  refresh: 'M4 1h4v1h2v1h1v2H9V4H8V3H4v1H3v2H2V3h1V2h1V1zm5 0h2v3H8V3h1V1zM1 7h2v1h1v1h4V8h1V6h1v3H9v1H8v1H4v-1H2V9H1V7zm0 1h3v1H3v2H1V8z',
  // Save / floppy disk
  save: 'M1 1h8v1h1v1h1v8H1V1zm2 1v3h5V2H3zm3 1h1v1H6V3zM3 7v3h6V7H3z',
  // Upload arrow into tray
  upload: 'M5 1h2v1h1v1h1v1H7v4H5V4H3V3h1V2h1V1zM2 9h8v2H2V9z',
  // Sparkle (AI generate)
  sparkle: 'M5 1h2v3h1v1h3v2H8v1H7v3H5V8H4V7H1V5h3V4h1V1z',
  // Certification badge / ribbon
  cert: 'M3 1h6v1h1v5H9v1H3V7H2V2h1V1zm1 1v4h4V2H4zm1 1h2v2H5V3zM3 8h2v3H4v-1H3V8zm4 0h2v2H8v1H7V8z',
  // User / profile silhouette
  user: 'M4 1h4v1h1v3H8v1H4V5H3V2h1V1zm1 1v3h2V2H5zM2 7h8v1h1v3H1V8h1V7zm1 1v2h6V8H3z',
  // Logout / exit door with arrow
  logout: 'M1 1h5v2H3v6h3v2H1V1zm6 2h1v1h1v1h1v2H9v1H8v1H7V7H4V5h3V3z',
  // Close ×
  close: 'M2 2h2v1h1v1h2V3h1V2h2v2H9v1H8v2h1v1h1v2H8V9H7V8H5v1H4v1H2V8h1V7h1V5H3V4H2V2z',
}

// Alternate 12×12 pixel frames that play on hover, palette selection, or mobile tab tap (unique per icon)
const ALT_PATHS: Partial<Record<SpriteName, string>> = {
  // Home: tiny chimney smoke puff rises above the roof
  home: 'M9 0h1v1H9V0zM8 1h1v1H8V1zM5 2h2v1h1v1h1v1h1v1h1v1H9v4H7V8H5v3H3V7H1V6h1V5h1V4h1V3h1V2z',
  // Papers: text lines scan/scroll inside the research sheet
  papers: 'M2 1h6v1h1v1h1v8H2V1zm1 1v8h6V4H7V2H3zm1 2h2v1H4V4zm0 2h4v1H4V6zm0 2h3v1H4V8z',
  // Work: briefcase lifts 1px with clasp popped open
  work: 'M4 0h4v2h3v8H1V2h3V0zm1 1v1h2V1H5zM2 3v2h8V3H2zm0 3v3h8V6H7v1H5V6H2z',
  // Notes (Blogs): pencil dips to write and leaves a crisp ink dot
  notes: 'M8 1h2v1h1v2h-1v1H9v1H8v1H7v1H6v1H5v1H2v-3h1V7h1V6h1V5h1V4h1V3h1V2h1V1zm0 2H7v1H6v1H5v1H4v1H3v2h2V8h1V7h1V6h1V5h1V3H8zM6 10h4v1H6v-1z',
  // Edit: pencil leaves ink stroke
  edit: 'M8 1h2v1h1v2h-1v1H9v1H8v1H7v1H6v1H5v1H2v-3h1V7h1V6h1V5h1V4h1V3h1V2h1V1zm0 2H7v1H6v1H5v1H4v1H3v2h2V8h1V7h1V6h1V5h1V3H8zM6 10h4v1H6v-1z',
  // CV: text lines scan/type downward inside the page
  cv: 'M2 1h5v1h1v1h1v1h1v7H2V1zm1 1v8h6V5H6V2H3zm1 3h2v1H4V5zm0 2h4v1H4V7zm0 2h3v1H4V9z',
  // Scholar: mortarboard lifts 1px & tassel swings outward
  scholar: 'M5 1h2v1h2v1h2v1H9v1H7v1H5V5H3V4H1V3h2V2h2V1zM3 6h6v2H8v1H4V8H3V6zm7-1h1v1h1v3h-1V6h-1V5z',
  // GitHub: octo-bit hops up 1px, blinks pixel eyes & wiggles feet
  github: 'M4 0h4v1h2v2h1v4h-1v2H9v1H8V8H7v2H5V8H4v2H3V9H2V7H1V3h1V1h2V0zm0 2H3v1H2v3h1v1h1V6h4v1h1V6h1V3H9V2H8v1H4V2zm0 2h1v1H4V4zm3 0h1v1H7V4z',
  // LinkedIn: dot of "i" hops upward
  linkedin: 'M1 1h10v10H1V1zm1 1v8h8V2H2zm1 0h1v1H3V2zm0 3h1v4H3V5zm2 0h3v1h1v3H8V6H6v3H5V5z',
  // X: diagonal pixel sparks pop around the cross
  x: 'M1 2h2v1h1v1h1v1h2V4h1V3h1V2h2v1h-1v1H9v1H8v2h1v1h1v1h1v1H9V9H8V8H7V7H5v1H4v1H3v1H1V9h1V8h1V7h1V5H3V4H2V3H1V2zM5 0h2v1H5V0zm0 11h2v1H5v-1zM0 5h1v2H0V5zm11 0h1v2h-1V5z',
  // Mail: envelope flap pops open with letter peeking inside
  mail: 'M5 0h2v1h2v1h2v2h1v7H0V4h1V2h2V1h2V0zm0 1v1H3v1H2v1h8V3H9V2H7V1H5zM1 5v5h10V5H9v1H8v1H4V6H3V5H1zm3 0h4v1H4V5z',
  // Code: blinking terminal cursor (underscore toggles off)
  code: 'M1 2h10v8H1V2zm1 1v6h8V3H2zm1 1h1v1h1v1H4v1H3V6h1V5H3V4z',
  // Moon: tiny pixel star twinkles beside the crescent
  moon: 'M5 1h3v1H6v1H5v2h1v2h2v1h2v1H8v1H4V9H3V8H2V4h1V3h1V2h1V1zM9 2h1v1h1v1h-1v1H9V4H8V3h1V2z',
  // Star / StarFill: corner pixel sparkles pop around star
  star: 'M5 1h2v2h1v1h3v2H9v1H8v1h1v3H7v-1H5v1H3V8h1V7H3V6H1V4h3V3h1V1zM1 1h1v1H1V1zm9 0h1v1h-1V1z',
  starFill: 'M5 1h2v2h1v1h3v2H9v1H8v1h1v3H7v-1H5v1H3V8h1V7H3V6H1V4h3V3h1V1zM1 1h1v1H1V1zm9 0h1v1h-1V1zM1 9h1v1H1V9zm9 0h1v1h-1V9z',
  // Trash: lid pops up 1px
  trash: 'M4 0h4v1h2v1H2V1h2V0zM3 4h6v7H3V4zm1 1v5h1V5H4zm3 0v5h1V5H7z',
  // Eye: pupil shifts & blinks cleanly
  eye: 'M4 3h4v1h2v1h1v2h-1v1H8v1H4V8H2V7H1V5h1V4h2V3zm0 1v1H2v2h2v1h4V7h2V5H8V4H4zm2 1h2v2H6V5z',
  // Sparkle: tiny companion sparks twinkle
  sparkle: 'M5 1h2v3h1v1h3v2H8v1H7v3H5V8H4V7H1V5h3V4h1V1zM2 2h1v1H2V2zm7 7h1v1H9V9z',
  // Cert: ribbon lifts 1px with center shine
  cert: 'M3 0h6v1h1v5H9v1H3V6H2V1h1V0zm1 1v4h4V1H4zm2 1h1v2H6V2zM3 8h2v3H4v-1H3V8zm4 0h2v2H8v1H7V8z',
  // User: slight nod upward
  user: 'M4 0h4v1h1v3H8v1H4V4H3V1h1V0zm1 1v3h2V1H5zM2 7h8v1h1v3H1V8h1V7zm1 1v2h6V8H3z',
  // Upload: arrow lifts 1px
  upload: 'M5 0h2v1h1v1h1v1H7v4H5V3H3V2h1V1h1V0zM2 9h8v2H2V9z',
  // Logout: arrow slides right 1px
  logout: 'M1 1h5v2H3v6h3v2H1V1zm7 2h1v1h1v1h1v2h-1v1H9v1H8V7H5V5h3V3z',
}

export default function PixelIcon({
  name,
  size = 12,
  className,
}: {
  name: SpriteName
  size?: number
  className?: string
}) {
  const alt = ALT_PATHS[name]
  return (
    <svg
      className={className ? `px-ico ${className}` : 'px-ico'}
      data-sprite={name}
      data-has-alt={alt ? 'true' : undefined}
      viewBox="0 0 12 12"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <path className="px-f0" d={PATHS[name]} fill="currentColor" />
      {alt && <path className="px-f1" d={alt} fill="currentColor" />}
    </svg>
  )
}
