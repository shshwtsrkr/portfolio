'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'
import {
  MdArticle, MdDarkMode, MdDashboard, MdLightMode, MdLogout, MdOpenInNew, MdOutlineArticle, MdOutlineDashboard, MdOutlineEditNote, MdEditNote, MdOutlinePerson,
  MdOutlineVerified, MdOutlineWorkOutline, MdOutlineWorkspaces, MdPerson, MdVerified, MdWork, MdWorkspaces,
} from 'react-icons/md'
import { createClient } from '@/lib/supabase'
import { chooseTheme } from '@/lib/theme'
import { IconButton } from '@/components/admin/m3'

// Same numbered contents as the public sidebar; number keys jump between sections here too. On phones the
// bottom bar shows icons instead (outlined, filled when current).
const NAV = [
  { label: 'Home', href: '/admin', icons: [MdOutlineDashboard, MdDashboard] },
  { label: 'Profile', href: '/admin/profile', icons: [MdOutlinePerson, MdPerson] },
  { label: 'Papers', href: '/admin/publications', icons: [MdOutlineArticle, MdArticle] },
  { label: 'Projects', href: '/admin/projects', icons: [MdOutlineWorkspaces, MdWorkspaces] },
  { label: 'Work', href: '/admin/experience', icons: [MdOutlineWorkOutline, MdWork] },
  { label: 'Certs', href: '/admin/certifications', icons: [MdOutlineVerified, MdVerified] },
  { label: 'Writing', href: '/admin/blogs', icons: [MdOutlineEditNote, MdEditNote] },
]

// The theme lives on <html data-theme>; watch it so the toggle icon stays in sync.
function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

export default function AdminNav({ devMode }: { devMode?: boolean }) {
  const pathname = usePathname()
  const router = useRouter()
  const dark = useSyncExternalStore(watchTheme, () => document.documentElement.getAttribute('data-theme') === 'dark', () => false)
  const active = NAV.findIndex(item => (item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)))

  useEffect(() => { NAV.forEach(item => router.prefetch(item.href)) }, [router])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target) || document.querySelector('dialog[open]')) return
      const item = NAV[Number(e.key)]
      if (/^\d$/.test(e.key) && item) { e.preventDefault(); router.push(item.href) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [router])

  const signOut = async () => {
    if (!devMode) await createClient().auth.signOut()
    router.push('/login')
  }

  return (
    <nav className="a-side" aria-label="Admin">
      <div className="a-side-top">
        <Link href="/admin" className="a-wordmark">Admin</Link>
        <a href="/" target="_blank" rel="noopener noreferrer" className="a-icon-btn" aria-label="Open the site" title="Open the site"><MdOpenInNew size={20} /></a>
        <IconButton label={dark ? 'Light theme' : 'Dark theme'} onClick={() => chooseTheme(dark ? 'light' : 'dark')}>{dark ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}</IconButton>
        <IconButton label="Sign out" onClick={signOut}><MdLogout size={20} /></IconButton>
      </div>
      <div className="a-toc" style={{ '--active': Math.max(active, 0), '--count': NAV.length } as React.CSSProperties} data-active={active >= 0}>
        <p className="a-toc-title">Contents</p>
        <ol>
          {NAV.map((item, i) => (
            <li key={item.href}>
              <Link href={item.href} className="a-toc-link" aria-current={i === active ? 'page' : undefined}>
                <span className="a-toc-n">{i}</span>
                {/* Phones show an icon (filled when current) instead of the number. */}
                <span className="a-toc-ico" aria-hidden="true">{item.icons.map((Icon, k) => <Icon key={k} className={k ? 'current' : 'idle'} size={22} />)}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ol>
        <span className="a-toc-marker" aria-hidden="true" />
      </div>
      <p className="a-side-hint">Press <kbd>0</kbd>–<kbd>{NAV.length - 1}</kbd> to jump.</p>
    </nav>
  )
}
