'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import PixelIcon from '@/components/site/PixelIcon'

const noop = () => () => {}
const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

/* Quiet keyboard-shortcuts cheat sheet summoned by pressing `?` anywhere or clicking the footer hint.
   Replaces static sidebar instructions with zero on-page visual clutter. */
export default function ShortcutsModal({ showWriting }: { showWriting: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const mac = useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), () => true)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      if (e.key === '?' && !document.querySelector('dialog[open]')) {
        e.preventDefault()
        setOpen(true)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('open-shortcuts', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('open-shortcuts', onOpen)
    }
  }, [])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])

  const close = () => setOpen(false)
  const maxSection = showWriting ? '4' : '3'

  return (
    <dialog
      ref={dialogRef}
      className="shortcuts-dialog"
      aria-label="Keyboard shortcuts"
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}
    >
      <div className="shortcuts-box">
        <div className="shortcuts-head">
          <span>Keyboard Shortcuts</span>
          <button type="button" className="shortcuts-close" onClick={close} aria-label="Close">
            <PixelIcon name="close" size={11} />
          </button>
        </div>

        <dl className="shortcuts-list">
          <div className="shortcuts-row">
            <dt>Search papers, projects &amp; BibTeX</dt>
            <dd><kbd>{mac ? '⌘K' : 'Ctrl+K'}</kbd> <span>or</span> <kbd>/</kbd></dd>
          </div>
          <div className="shortcuts-row">
            <dt>Jump between sections</dt>
            <dd><kbd>0</kbd>–<kbd>{maxSection}</kbd></dd>
          </div>
          <div className="shortcuts-row">
            <dt>Toggle Light / Dark mode</dt>
            <dd><kbd>T</kbd></dd>
          </div>
          <div className="shortcuts-row">
            <dt>Open this reference</dt>
            <dd><kbd>?</kbd></dd>
          </div>
          <div className="shortcuts-row">
            <dt>Close dialog</dt>
            <dd><kbd>Esc</kbd></dd>
          </div>
        </dl>
      </div>
    </dialog>
  )
}

export function ShortcutsTrigger() {
  return (
    <button
      type="button"
      className="footer-shortcuts-btn"
      onClick={() => window.dispatchEvent(new Event('open-shortcuts'))}
    >
      Press <kbd>?</kbd> for shortcuts
    </button>
  )
}
