// Thumbnail sizes for paper figures and project previews.
// Highlight cards (3-column grid on Home) use HL_THUMB; list rows (/publications, /projects) use THUMB.
export const THUMB = { width: 360, height: 220, sizes: '(max-width: 780px) 220px, 180px' } as const
export const HL_THUMB = { width: 580, height: 360, sizes: '(max-width: 540px) 92vw, (max-width: 780px) 45vw, 290px' } as const
