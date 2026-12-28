'use client'

import { useState } from 'react'
import PixelIcon from '@/components/site/PixelIcon'
import { snackbar } from '@/lib/toast'

export default function CopyUrlButton() {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      snackbar('Link copied.')
      setDone(true)
      setTimeout(() => setDone(false), 1600)
    } catch {
      snackbar('Couldn’t copy: clipboard is blocked here.')
    }
  }
  return (
    <button type="button" className="bit-btn" onClick={copy} data-done={done || undefined}>
      <span className="copy-idle">
        <PixelIcon name="copy" size={11} />
        Copy link
      </span>
      <span className="copy-done" aria-hidden={!done}>
        <PixelIcon name="check" size={11} />
        Copied
      </span>
    </button>
  )
}
