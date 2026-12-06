'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { loadIndex, openSearch } from '@/lib/search-client'

export { openSearch }

// The palette's code stays out of the first load; it is fetched on idle, on hover of the button, or on first use.
const loadPalette = () => import('@/components/site/Palette')
const Palette = dynamic(loadPalette, { ssr: false })
export function warmSearch() { loadIndex(); loadPalette() }

const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

/* Site-wide search: ⌘K / Ctrl+K anywhere, or "/" when not typing in a field. Also opened by any openSearch() call. */
export default function Search() {
  const [open, setOpen] = useState<{ query: string } | null>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const combo = e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !e.altKey
      const slash = e.key === '/' && !e.metaKey && !e.ctrlKey && !typing(e.target)
      if (!combo && !slash) return
      e.preventDefault()
      setOpen(o => o ?? { query: '' })
    }
    const onOpen = (e: Event) => setOpen({ query: (e as CustomEvent<string>).detail || '' })
    window.addEventListener('keydown', onKey)
    window.addEventListener('open-search', onOpen)
    // Warm up once the page has settled, so the first open is instant.
    const idle = (window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 2500)))(() => warmSearch(), { timeout: 5000 })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('open-search', onOpen)
      ;(window.cancelIdleCallback ?? clearTimeout)(idle as number)
    }
  }, [])
  return open ? <Palette initialQuery={open.query} onClose={() => setOpen(null)} /> : null
}
