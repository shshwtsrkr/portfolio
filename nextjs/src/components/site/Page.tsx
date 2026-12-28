import { Md } from '@/components/Markdown'

export default function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <main id="main" className={`shell page-enter${className ? ` ${className}` : ''}`} tabIndex={-1}>
      {children}
    </main>
  )
}

/* Numbered editorial section header with boxed mono index numeral */
export function PageHead({ n, title, note, count, children }: {
  n?: number; title: string; note?: string; count?: number; children?: React.ReactNode
}) {
  return (
    <header className="page-head">
      <div className="page-head-row">
        {n !== undefined && <span className="section-num tabular" aria-hidden="true">0{n}</span>}
        <h1>
          {title}
          {!!count && <span className="page-count">{String(count).padStart(2, '0')}</span>}
        </h1>
      </div>
      {note && <div className="page-note"><Md>{note}</Md></div>}
      {children}
    </header>
  )
}

export function Empty({ text }: { text: string }) {
  return <div className="empty"><Md>{text}</Md></div>
}
