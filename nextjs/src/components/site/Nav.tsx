'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'
import type { IconType } from 'react-icons'
import {
  MdArticle, MdDarkMode, MdEditNote, MdLightMode, MdOutlineArticle, MdOutlineEditNote, MdOutlinePerson, MdOutlineScience,
  MdOutlineWorkOutline, MdPerson, MdScience, MdSearch, MdWork,
} from 'react-icons/md'
import { toggleTheme } from '@/lib/theme'
import { NAV_LINKS, navDirection } from '@/lib/nav'
import { openSearch } from '@/lib/search-client'
import { warmSearch } from '@/components/site/Search'

// The theme lives on <html data-theme>, set before paint by the script in app/layout.tsx.
const readTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light') as 'light' | 'dark'
function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}
const noop = () => () => {}
// Phone tab bar only: an icon per section (outlined, filled when current) in place of the number, since phones
// have no number keys to make the numbers useful.
const ICONS: Record<string, [IconType, IconType]> = {
  '/': [MdOutlinePerson, MdPerson], '/publications': [MdOutlineArticle, MdArticle], '/projects': [MdOutlineScience, MdScience],
  '/experience': [MdOutlineWorkOutline, MdWork], '/blogs': [MdOutlineEditNote, MdEditNote],
}
const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

/* The sidebar (a top bar on tablets, a top bar plus a bottom tab bar on phones). It holds what a visitor needs
   on every page: who this is, what they do now, search, the numbered contents, CV and contact. Section numbers
   double as shortcuts: press 0–4 anywhere. */
export default function Nav({ name, role, now, counts, showWriting, children }: {
  name: string; role: string; now: string[]; counts: Record<string, number>; showWriting: boolean; children?: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const theme = useSyncExternalStore(watchTheme, readTheme, () => 'light' as const)
  const mac = useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), () => true)
  const links = NAV_LINKS.filter(l => showWriting || l.href !== '/blogs')
  const active = links.findIndex(l => l.href === pathname)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || document.querySelector('dialog[open]')) return
      const link = links.find(l => String(l.n) === e.key)
      if (!link || link.href === pathname) return
      e.preventDefault()
      router.push(link.href, { transitionTypes: navDirection(pathname, link.href) })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [links, pathname, router])

  return (
    <aside className="side">
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="side-top">
        <Link href="/" className="wordmark" transitionTypes={navDirection(pathname, '/')}>{name}</Link>
        <button type="button" className="icon-btn search-icon" onClick={() => openSearch()} onPointerEnter={warmSearch} aria-label="Search the site"><MdSearch size={22} /></button>
        <button type="button" className="icon-btn theme-btn" onClick={toggleTheme} data-theme-icon={theme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
          <MdLightMode className="sun" size={20} aria-hidden="true" /><MdDarkMode className="moon" size={20} aria-hidden="true" />
        </button>
      </div>
      <p className="side-role">{role}</p>
      {now.length > 0 && <p className="side-now"><i className="live" aria-hidden="true" /><span>Now: {now.join('; ')}</span></p>}

      <button type="button" className="side-search" onClick={() => openSearch()} onPointerEnter={warmSearch} onFocus={warmSearch} aria-keyshortcuts="/ Control+K Meta+K">
        <MdSearch size={18} aria-hidden="true" /><span>Search everything</span><kbd aria-hidden="true">{mac ? '⌘K' : '/'}</kbd>
      </button>

      <nav className="toc" aria-label="Contents" style={{ '--active': active, '--count': links.length } as React.CSSProperties} data-active={active >= 0}>
        <p className="toc-title" aria-hidden="true">Contents</p>
        <ol>
          {links.map(l => (
            <li key={l.href}>
              <Link href={l.href} className="toc-link" aria-current={pathname === l.href ? 'page' : undefined} transitionTypes={navDirection(pathname, l.href)} aria-keyshortcuts={String(l.n)}>
                <span className="toc-n" aria-hidden="true">{l.n}</span>
                <TabIcon href={l.href} />
                <span className="toc-label"><span className="full">{l.label}</span><span className="short">{l.short}</span></span>
                {!!counts[l.href] && <span className="toc-count">{counts[l.href]}</span>}
              </Link>
            </li>
          ))}
        </ol>
        <span className="toc-marker" aria-hidden="true" />
      </nav>
      {children}
    </aside>
  )
}

function TabIcon({ href }: { href: string }) {
  const [Idle, Current] = ICONS[href] ?? []
  if (!Idle || !Current) return null
  return <span className="toc-ico" aria-hidden="true"><Idle className="idle" size={22} /><Current className="current" size={22} /></span>
}
