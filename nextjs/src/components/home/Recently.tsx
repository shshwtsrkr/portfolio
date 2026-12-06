import { MdChevronRight } from 'react-icons/md'
import { MdInline } from '@/components/Markdown'
import type { NewsItem } from '@/lib/news'

/* "Recently": newest first, grouped by year. Paper rows open the paper (the row grows into its card, see
   ResearchMap's data-morph handler); role and certification rows are plain. */
export default function Recently({ news }: { news: NewsItem[] }) {
  if (!news.length) return null
  return (
    <section className="block" aria-labelledby="h-news">
      <h2 id="h-news" className="block-title">Recently</h2>
      <ul className="news">
        {news.map((n, i) => {
          const first = i === 0 || news[i - 1].year !== n.year
          const inner = (
            <>
              <time>{first ? n.year : <span className="sr-only">{n.year}</span>}</time>
              <span className="news-month">{n.month}</span>
              <span className="news-text">{n.kind && <span className="news-tag" data-kind={n.kind}>{n.kind}</span>}<MdInline>{n.text}</MdInline></span>
              {n.work && <MdChevronRight className="news-go" size={20} aria-hidden="true" />}
            </>
          )
          return (
            <li key={n.key} data-work={n.work} className={first ? 'news-first' : undefined}>
              {n.work ? <a className="news-row" href={`/publications#${n.work}`} data-morph>{inner}</a> : <div className="news-row">{inner}</div>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
