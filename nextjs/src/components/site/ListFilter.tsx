'use client'

import { useEffect, useLayoutEffect, useState } from 'react'
import { MdClose, MdSearch } from 'react-icons/md'
import { fold } from '@/lib/search'
import { flash } from '@/lib/flash'
import { morph } from '@/lib/morph'

export interface TopicChip { key: string; label: string; count: number }

/* Filters a server-rendered list in place: each entry carries `data-item`, `data-topic` and a lowercased
   haystack in `data-q`, so typing just toggles `hidden` (no re-render, no list data shipped as JS).
   The query and topic live in the URL (?q=…&topic=…), so a filtered view can be shared or bookmarked.
   Also lands visitors on the right entry: a #hash flashes it, and a map dot morphs into it. */
export default function ListFilter({ listId, topics = [], noun, total, minimum = 4 }: {
  listId: string; topics?: TopicChip[]; noun: string; total: number; minimum?: number
}) {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<string | null>(null)
  const [shown, setShown] = useState(total)
  const controls = total >= minimum

  // Arriving from the map: become the morph target before the browser captures the new page.
  useLayoutEffect(() => {
    const id = morph.target
    morph.ghost?.remove()
    morph.ghost = null
    if (!id) return
    morph.target = null
    const el = document.getElementById(id)
    if (!el) return
    el.style.viewTransitionName = 'work-morph'
    el.scrollIntoView({ block: 'center' })
    const t = setTimeout(() => { el.style.viewTransitionName = ''; flash(el, false) }, 650)
    return () => clearTimeout(t)
  }, [])

  // Initial state from the URL, and a plain #hash arrival.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    // The page is prerendered without a query, so the URL can only be read once it has hydrated.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(params.get('q') || '')
    setTopic(params.get('topic'))
    const id = window.location.hash.slice(1)
    if (!id || document.getElementById(id)?.style.viewTransitionName) return
    const raf = requestAnimationFrame(() => { const el = document.getElementById(id); if (el) flash(el) })
    return () => cancelAnimationFrame(raf)
  }, [])

  // Search sent here by the palette while already on this page; or an entry that must be visible to be shown.
  useEffect(() => {
    const onQuery = (e: Event) => { setTopic(null); setQuery((e as CustomEvent<string>).detail) }
    const onReveal = (e: Event) => {
      const el = document.getElementById((e as CustomEvent<string>).detail)
      if (el?.closest(`#${listId}`) && el.hidden) { setQuery(''); setTopic(null) }
    }
    window.addEventListener('list-query', onQuery)
    window.addEventListener('reveal-item', onReveal)
    return () => { window.removeEventListener('list-query', onQuery); window.removeEventListener('reveal-item', onReveal) }
  }, [listId])

  useEffect(() => {
    const root = document.getElementById(listId)
    if (!root) return
    const terms = fold(query).split(/\s+/).filter(Boolean)
    let count = 0
    root.querySelectorAll<HTMLElement>('[data-item]').forEach(el => {
      const ok = (!topic || el.dataset.topic === topic) && terms.every(t => (el.dataset.q || '').includes(t))
      el.hidden = !ok
      if (ok) count++
    })
    root.querySelectorAll<HTMLElement>('[data-group]').forEach(g => { g.hidden = !g.querySelector('[data-item]:not([hidden])') })
    // The count comes from the DOM this effect just filtered.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(count)
    const url = new URL(window.location.href)
    if (query.trim()) url.searchParams.set('q', query.trim()); else url.searchParams.delete('q')
    if (topic) url.searchParams.set('topic', topic); else url.searchParams.delete('topic')
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
  }, [query, topic, listId])

  const filtered = !!query.trim() || !!topic
  if (!controls && !filtered) return null
  return (
    <div className="filter" role="search">
      <label className="filter-search">
        <MdSearch size={20} aria-hidden="true" />
        <span className="sr-only">Filter {noun}</span>
        <input type="search" value={query} placeholder={`Filter ${total} ${noun}`} onChange={e => setQuery(e.target.value)} />
      </label>
      {topics.length > 1 && (
        <div className="filter-chips" role="group" aria-label="Topic">
          {topics.map(t => (
            <button key={t.key} type="button" className={`chip t-${t.key}`} aria-pressed={topic === t.key} onClick={() => setTopic(v => (v === t.key ? null : t.key))}>
              <i className="topic-dot" aria-hidden="true" />{t.label}<span className="chip-count">{t.count}</span>
            </button>
          ))}
        </div>
      )}
      <p className="filter-status" role="status">
        {filtered && (shown === 0
          ? <>Nothing matches. <button type="button" className="link-btn" onClick={() => { setQuery(''); setTopic(null) }}>Show all {total}</button></>
          : <>{shown} of {total} {noun} <button type="button" className="link-btn" onClick={() => { setQuery(''); setTopic(null) }}><MdClose size={14} aria-hidden="true" />clear</button></>)}
      </p>
    </div>
  )
}
