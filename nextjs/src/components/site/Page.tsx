import { ViewTransition } from 'react'
import { Md } from '@/components/Markdown'

/* Every page's content sits in one view-transition layer. Moving along the nav slides it (left or right, by nav
   order); opening an entry from the map crossfades it while the dot grows into its card; anything else (back
   button, search) is a quick crossfade. The top bar is its own layer and stays put. */
const MOTION = { 'nav-forward': 'vt-forward', 'nav-back': 'vt-back', 'work-open': 'vt-fade', default: 'vt-fade' }

export default function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ViewTransition enter={MOTION} exit={MOTION} default="none">
      <main id="main" className={`shell${className ? ` ${className}` : ''}`} tabIndex={-1}>{children}</main>
    </ViewTransition>
  )
}

/* Section header: the section's number (also its keyboard shortcut), the title, and a one-line note. */
export function PageHead({ n, title, note, count, children }: { n?: number; title: string; note?: string; count?: number; children?: React.ReactNode }) {
  return (
    <header className="page-head">
      <h1>{n !== undefined && <span className="sec-n" aria-hidden="true">{n}</span>}{title}{!!count && <span className="page-count">{count}</span>}</h1>
      {note && <div className="page-note"><Md>{note}</Md></div>}
      {children}
    </header>
  )
}

export function Empty({ text }: { text: string }) {
  return <div className="empty"><Md>{text}</Md></div>
}
