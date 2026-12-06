'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { MdClose } from 'react-icons/md'
import { prefersStill } from '@/lib/flash'
import { THUMB } from '@/lib/figure'

type Fig = { src: string; title: string }

/* One figure viewer per page. Any `[data-figure]` button opens it: the viewer grows out of that thumbnail and
   shrinks back into it on close (FLIP: transform/opacity only, so it stays on the compositor). Hovering a
   thumbnail mounts the full-size image early, so it is usually ready by the click. */
export default function FigureViewer() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const originRef = useRef<HTMLElement | null>(null)
  const closingRef = useRef(false)
  const [figure, setFigure] = useState<Fig | null>(null)
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set())

  const fromThumb = (dialog: HTMLDialogElement) => {
    const thumb = originRef.current?.getBoundingClientRect()
    if (!thumb || !thumb.width) return null
    const box = dialog.getBoundingClientRect()
    const dx = thumb.left + thumb.width / 2 - (box.left + box.width / 2)
    const dy = thumb.top + thumb.height / 2 - (box.top + box.height / 2)
    return `translate(${dx}px, ${dy}px) scale(${thumb.width / box.width})`
  }

  useEffect(() => {
    const read = (t: EventTarget | null) => {
      const el = (t as HTMLElement | null)?.closest?.<HTMLElement>('[data-figure]')
      return el ? { el, fig: { src: el.dataset.figure!, title: el.dataset.title || '' } } : null
    }
    const onOver = (e: Event) => { const hit = read(e.target); if (hit && !dialogRef.current?.open) setFigure(hit.fig) }
    const onClick = (e: MouseEvent) => {
      const hit = read(e.target)
      const dialog = dialogRef.current
      if (!hit || !dialog) return
      originRef.current = hit.el
      flushSync(() => setFigure(hit.fig))
      dialog.showModal()
      const start = prefersStill() ? 'scale(.96)' : fromThumb(dialog) ?? 'scale(.96)'
      dialog.animate([{ transform: start, opacity: 0.35 }, { transform: 'none', opacity: 1 }], { duration: prefersStill() ? 200 : 460, easing: 'cubic-bezier(.22, 1, .36, 1)' })
      try { dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', pseudoElement: '::backdrop' }) } catch { /* no pseudo-element animation */ }
    }
    document.addEventListener('pointerover', onOver)
    document.addEventListener('focusin', onOver)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('focusin', onOver)
      document.removeEventListener('click', onClick)
    }
  }, [])

  const hide = () => {
    const dialog = dialogRef.current
    if (!dialog?.open || closingRef.current) return
    const end = prefersStill() ? 'scale(.96)' : fromThumb(dialog) ?? 'scale(.96)'
    closingRef.current = true
    const anims = [dialog.animate([{ transform: 'none', opacity: 1 }, { transform: end, opacity: 0 }], { duration: prefersStill() ? 160 : 320, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' })]
    try { anims.push(dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-in', fill: 'forwards', pseudoElement: '::backdrop' })) } catch { /* no pseudo-element animation */ }
    anims[0].onfinish = () => {
      dialog.close()
      anims.forEach(a => a.cancel())
      closingRef.current = false
      originRef.current?.focus({ preventScroll: true })
    }
  }
  const ready = !!figure && loaded.has(figure.src)

  return (
    <dialog ref={dialogRef} className="lightbox" onClick={e => { if (e.target === e.currentTarget) hide() }} onCancel={e => { e.preventDefault(); hide() }} aria-label="Figure">
      {figure && (
        <figure>
          <div className="lightbox-frame" data-ready={ready}>
            <Image className="lightbox-placeholder" src={figure.src} alt="" {...THUMB} aria-hidden="true" />
            {!ready && <span className="spinner" role="status"><span className="sr-only">Loading figure</span></span>}
            <Image key={figure.src} className="lightbox-full" src={figure.src} alt={`Figure from “${figure.title}”`} width={1400} height={900} sizes="min(92vw, 1100px)" loading="eager"
              onLoad={() => setLoaded(prev => new Set(prev).add(figure.src))} />
          </div>
          <figcaption>{figure.title}</figcaption>
        </figure>
      )}
      <button type="button" className="lightbox-close" onClick={hide} aria-label="Close"><MdClose size={22} /></button>
    </dialog>
  )
}
