'use client'

import { useState } from 'react'
import { snackbar } from '@/lib/toast'

/* Copies `text` and confirms in place (the label swaps to `doneLabel` for a moment) and in a snackbar. */
export default function CopyButton({ text, toast, doneLabel = 'Copied', className, children, title }: {
  text: string; toast: string; doneLabel?: string; className?: string; children: React.ReactNode; title?: string
}) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      snackbar(toast)
      setDone(true)
      setTimeout(() => setDone(false), 1600)
    } catch { snackbar('Couldn’t copy: the clipboard is blocked here.') }
  }
  return (
    <button type="button" className={className} onClick={copy} data-done={done || undefined} aria-label={title}>
      <span className="copy-idle">{children}</span>
      <span className="copy-done" aria-hidden={!done}>{doneLabel}</span>
    </button>
  )
}
