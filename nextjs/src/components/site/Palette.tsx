'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import PixelIcon, { type SpriteName } from '@/components/site/PixelIcon'
import UtilityIcon from '@/components/site/UtilityIcon'
import { fold, type SearchItem, type SearchKind } from '@/lib/search'
import { loadIndex } from '@/lib/search-client'
import { navDirection } from '@/lib/nav'
import { flash, prefersStill, waitForId } from '@/lib/flash'
import { toggleTheme } from '@/lib/theme'
import { snackbar } from '@/lib/toast'

const GROUPS: Array<{ kinds: SearchKind[]; label: string; more?: { href: string; noun: string } }> = [
  { kinds: ['page'], label: 'Pages' },
  { kinds: ['paper'], label: 'Papers', more: { href: '/publications', noun: 'papers' } },
  { kinds: ['role', 'cert'], label: 'Work' },
  { kinds: ['project'], label: 'Projects', more: { href: '/projects', noun: 'projects' } },
  { kinds: ['post'], label: 'Blogs', more: { href: '/blogs', noun: 'posts' } },
  { kinds: ['cite'], label: 'Cite' },
  { kinds: ['link'], label: 'Elsewhere' },
  { kinds: ['action'], label: 'Actions' },
]

function spriteFor(item: SearchItem): SpriteName {
  if (item.act === 'theme') return 'moon'
  if (item.act === 'copy') return item.kind === 'cite' ? 'quote' : 'mail'
  if (item.id === 'act-cv') return 'cv'
  if (item.kind === 'page') {
    if (item.href === '/') return 'home'
    if (item.href === '/publications') return 'papers'
    if (item.href === '/projects') return 'code'
    if (item.href === '/experience') return 'work'
    if (item.href === '/blogs') return 'notes'
    return 'arrow'
  }
  if (item.kind === 'link') {
    if (item.id.includes('scholar')) return 'scholar'
    if (item.id.includes('github')) return 'github'
    if (item.id.includes('linkedin')) return 'linkedin'
    if (item.id.includes('twitter') || item.id === 'link-x') return 'x'
    return 'link'
  }
  const map: Record<SearchKind, SpriteName> = {
    page: 'arrow',
    paper: 'paper',
    project: 'code',
    role: 'work',
    cert: 'check',
    post: 'notes',
    cite: 'quote',
    link: 'link',
    action: 'cv',
  }
  return map[item.kind]
}

const PER_GROUP = 6
const EMPTY = [
  'Even Reviewer 2 couldn’t find that. Try a venue (EAAI, ICPR), a topic (medical), or “cite”.',
  'No hits. Try a broader word, a year, or a co-author’s name.',
  'Nothing here yet, though it would make a good paper. Try “text”, “tumor”, or “github”.',
]

type Row = ({ item: SearchItem } | { more: { href: string; label: string } }) & { i: number }

function highlight(text: string, terms: string[]) {
  if (!terms.length) return text
  const folded = fold(text)
  const marks = new Array(text.length).fill(false)
  if (folded.length === text.length) {
    for (const t of terms) {
      let i = folded.indexOf(t)
      while (i >= 0) {
        marks.fill(true, i, i + t.length)
        i = folded.indexOf(t, i + t.length)
      }
    }
  }
  const out: React.ReactNode[] = []
  let i = 0
  while (i < text.length) {
    let j = i
    while (j < text.length && marks[j] === marks[i]) j++
    out.push(marks[i] ? <mark key={i}>{text.slice(i, j)}</mark> : text.slice(i, j))
    i = j
  }
  return out
}

const rowIndex = (t: EventTarget) => {
  const el = (t as HTMLElement).closest?.<HTMLElement>('[data-index]')
  return el ? Number(el.dataset.index) : null
}

export default function Palette({ initialQuery, onClose }: { initialQuery: string; onClose: () => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [items, setItems] = useState<SearchItem[] | null>(null)
  const [query, setQuery] = useState(initialQuery)
  const [active, setActive] = useState(0)
  const [closing, setClosing] = useState(false)
  const [quip] = useState(() => EMPTY[Math.floor(Math.random() * EMPTY.length)])

  useEffect(() => {
    dialog.current?.showModal()
    input.current?.focus()
    loadIndex().then(setItems)
  }, [])

  const terms = useMemo(() => fold(query).split(/\s+/).filter(Boolean), [query])
  const rows = useMemo(() => {
    if (!items) return []
    const hits = items.filter(it => (terms.length ? terms.every(t => it.q.includes(t)) : !it.typed))
    const score = (it: SearchItem) => {
      const title = fold(it.title)
      return (title.startsWith(terms.join(' ')) ? 4 : 0) + terms.filter(t => title.includes(t)).length
    }
    const out: Array<{ label: string; rows: Row[] }> = []
    let i = 0
    for (const g of GROUPS) {
      const inGroup = hits.filter(h => g.kinds.includes(h.kind))
      if (!inGroup.length) continue
      if (terms.length) inGroup.sort((a, b) => score(b) - score(a))
      const shown: Row[] = inGroup.slice(0, PER_GROUP).map(item => ({ item, i: i++ }))
      if (terms.length && g.more && inGroup.length > 1) {
        shown.push({
          i: i++,
          more: { href: `${g.more.href}?q=${encodeURIComponent(query.trim())}`, label: `See all ${inGroup.length} ${g.more.noun}` },
        })
      }
      out.push({ label: g.label, rows: shown })
    }
    return out
  }, [items, terms, query])
  const flat = useMemo(() => rows.flatMap(g => g.rows), [rows])

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const close = (then?: () => void) => {
    if (closing) return
    setClosing(true)
    setTimeout(() => { dialog.current?.close(); onClose(); then?.() }, prefersStill() ? 0 : 120)
  }

  const go = (href: string) => {
    if (/^https?:/.test(href) || href.startsWith('/api/')) {
      window.open(href, '_blank', 'noopener')
      return close()
    }
    const [path, hash] = href.split('#')
    const [route, search] = path.split('?')
    close(async () => {
      router.push(href, { scroll: false, transitionTypes: navDirection(pathname, route) })
      if (search !== undefined) window.dispatchEvent(new CustomEvent('list-query', { detail: new URLSearchParams(search).get('q') || '' }))
      if (hash) {
        const el = await waitForId(hash)
        if (el) flash(el)
      }
    })
  }

  const run = (row: Row | undefined) => {
    if (!row) return
    if ('more' in row) return go(row.more.href)
    const it = row.item
    if (it.act === 'theme') return close(toggleTheme)
    if (it.act === 'copy' && it.text) {
      const text = it.text
      return close(() => navigator.clipboard.writeText(text).then(
        () => snackbar(it.kind === 'cite' ? 'BibTeX copied.' : `Copied ${text}`),
        () => snackbar('Couldn’t copy: clipboard is blocked here.'),
      ))
    }
    if (it.href) go(it.href)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || (e.key === 'n' && e.ctrlKey)) { e.preventDefault(); setActive(a => (flat.length ? (a + 1) % flat.length : 0)) }
    else if (e.key === 'ArrowUp' || (e.key === 'p' && e.ctrlKey)) { e.preventDefault(); setActive(a => (flat.length ? (a - 1 + flat.length) % flat.length : 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); run(flat[active]) }
  }

  const activeId = flat.length ? `pal-${active}` : undefined
  return (
    <dialog
      ref={dialog}
      className="palette"
      data-closing={closing || undefined}
      aria-label="Search the site"
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}
    >
      <div className="palette-box">
        <label className="palette-input">
          <UtilityIcon name="search" size={16} />
          <input
            ref={input}
            value={query}
            onChange={e => { setQuery(e.target.value); setActive(0) }}
            onKeyDown={onKey}
            placeholder="Search papers, projects, roles… or type “cite”"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            spellCheck={false}
            autoComplete="off"
          />
          <button type="button" className="palette-esc-btn" onClick={() => close()} aria-label="Close search">
            <kbd className="palette-esc">esc</kbd>
          </button>
        </label>

        <div
          ref={list}
          id="palette-list"
          className="palette-list"
          role="listbox"
          aria-label="Results"
          onClick={e => { const i = rowIndex(e.target); if (i !== null) run(flat[i]) }}
          onPointerMove={e => { const i = rowIndex(e.target); if (i !== null && i !== active) setActive(i) }}
        >
          {!items ? (
            <p className="palette-note">Loading index…</p>
          ) : !flat.length ? (
            <p className="palette-note" role="status">{quip}</p>
          ) : (
            rows.map(g => (
              <Fragment key={g.label}>
                <p className="palette-group" role="presentation">{g.label}</p>
                {g.rows.map(row => {
                  const i = row.i
                  if ('more' in row) {
                    return (
                      <div key={row.more.href} id={`pal-${i}`} data-index={i} role="option" aria-selected={i === active} className="palette-row is-more">
                        <span className="palette-ico" aria-hidden="true"><PixelIcon name="arrow" size={11} /></span>
                        <span className="palette-text">
                          <span className="palette-title">{row.more.label}</span>
                        </span>
                        <span className="palette-go" aria-hidden="true"><PixelIcon name="arrow" size={11} /></span>
                      </div>
                    )
                  }
                  const it = row.item
                  const isExternal = /^https?:/.test(it.href || '')
                  const keyMatch = it.kind === 'page' ? it.sub?.match(/press (\d)/)?.[1] : undefined
                  return (
                    <div key={it.id} id={`pal-${i}`} data-index={i} role="option" aria-selected={i === active} className="palette-row" data-kind={it.kind}>
                      <span className="palette-ico" aria-hidden="true">
                        <PixelIcon name={spriteFor(it)} size={12} />
                      </span>
                      <span className="palette-text">
                        <span className="palette-title">{highlight(it.title, terms)}</span>
                        {it.sub && it.kind !== 'page' && <span className="palette-sub">{highlight(it.sub, terms)}</span>}
                      </span>
                      {keyMatch ? (
                        <kbd className="palette-key">{keyMatch}</kbd>
                      ) : it.act === 'copy' ? (
                        <span className="palette-hint">copy</span>
                      ) : (
                        <span className="palette-go" aria-hidden="true">
                          <PixelIcon name={isExternal ? 'link' : 'arrow'} size={11} />
                        </span>
                      )}
                    </div>
                  )
                })}
              </Fragment>
            ))
          )}
        </div>

        <p className="palette-foot" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
          <span className="palette-tip">type “cite” for BibTeX</span>
        </p>
      </div>
    </dialog>
  )
}
