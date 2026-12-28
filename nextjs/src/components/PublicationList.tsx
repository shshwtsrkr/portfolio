import Image from 'next/image'
import Link from 'next/link'
import { MdInline } from '@/components/Markdown'
import PixelIcon, { type SpriteName } from '@/components/site/PixelIcon'
import PublicationDrawers from '@/components/site/PublicationDrawers'
import { bibtex, isFinalStatus, markAuthor, pubSlug, venueAbbr, venueName, venueTone } from '@/lib/format'
import { THUMB } from '@/lib/figure'
import { fold } from '@/lib/search'
import { pubTopic, TOPIC_LABEL } from '@/lib/topics'
import type { Publication } from '@/types'

function Ref({ pub, showYear, me, eager }: { pub: Publication; showYear: boolean; me: string; eager?: boolean }) {
  const links: Array<{ label: string; href: string; sprite: SpriteName }> = [
    ...(pub.show_pdf_button && pub.pdf_url ? [{ label: 'Paper', href: pub.pdf_url, sprite: 'paper' as const }] : []),
    ...(pub.show_code_button && pub.code_url ? [{ label: 'Code', href: pub.code_url, sprite: 'code' as const }] : []),
    ...(pub.show_doi_button && pub.doi ? [{ label: 'DOI', href: `https://doi.org/${pub.doi}`, sprite: 'link' as const }] : []),
  ]
  const topic = pubTopic(pub)
  const abbr = pub.venue ? venueAbbr(pub.venue) : ''
  const fullVenue = pub.venue ? venueName(pub.venue) : ''
  const tone = venueTone(pub.venue)
  const statusBadge = pub.status && !isFinalStatus(pub.status) ? pub.status : null
  const paperHref = `/publications/${pubSlug(pub)}`

  const linkNodes = (
    <>
      {links.map(link => (
        <a key={link.label} className="act" href={link.href} target="_blank" rel="noopener noreferrer">
          <PixelIcon name={link.sprite} size={11} />
          {link.label}
        </a>
      ))}
    </>
  )
  const cites = pub.show_citations && !!pub.citation_count
    ? <span className="ref-cites">{pub.citation_count} citations</span>
    : null

  return (
    <li
      id={`pub-${pub.id}`}
      data-work={`pub-${pub.id}`}
      data-item
      data-topic={topic}
      data-q={fold([pub.title, pub.authors, pub.venue, abbr, fullVenue, pub.publication_year, pub.status, TOPIC_LABEL[topic], pub.abstract_text, pub.doi].filter(Boolean).join(' '))}
      className={`ref ref-pub${pub.thumbnail_url ? ' has-fig' : ''}`}
    >
      {pub.thumbnail_url && (
        <button
          type="button"
          className="pub-fig"
          data-figure={pub.thumbnail_url}
          data-title={pub.title}
          aria-label={`Enlarge figure: ${pub.title}`}
        >
          <div className="pub-fig-inner bit-frame">
            <Image src={pub.thumbnail_url} alt="" {...THUMB} priority={eager} />
          </div>
        </button>
      )}

      <div className="ref-body">
        <h3 className="ref-title">
          <Link href={paperHref} scroll={false} className="pub-card-link">
            <MdInline>{pub.title}</MdInline>
          </Link>
        </h3>
        {pub.authors && (
          <p className="ref-authors">
            {markAuthor(pub.authors, me).map((p, i) =>
              p.me ? <span key={i} className="author-me">{p.text}</span> : <span key={i}>{p.text}</span>,
            )}
          </p>
        )}

        <div className="pub-meta-line">
          {abbr && <span className={`venue-pill v-${tone}`}>{abbr}</span>}
          {fullVenue && fullVenue !== abbr && <span className="pub-venue-full">{fullVenue}</span>}
          {showYear && pub.publication_year && <span className="pub-year-inline tabular">{pub.publication_year}</span>}
          {statusBadge && <span className="venue-pill v-coral">{statusBadge}</span>}
          <span className={`topic t-${topic}`}>
            <i className="topic-dot" aria-hidden="true" />
            {TOPIC_LABEL[topic]}
          </span>
        </div>

        <PublicationDrawers
          id={pub.id}
          paperHref={paperHref}
          hasAbstract={!!pub.abstract_text}
          links={linkNodes}
          bibtexText={bibtex(pub)}
          extra={cites}
        />
      </div>
    </li>
  )
}

export default function PublicationList({ publications, groupByYear, me, id }: {
  publications: Publication[]; groupByYear?: boolean; me: string; id?: string
}) {
  const eagerIds = new Set(publications.slice(0, 2).map(p => p.id))
  const refs = (list: Publication[]) => (
    <ol className="refs">
      {list.map(p => <Ref key={p.id} pub={p} showYear={!groupByYear} me={me} eager={eagerIds.has(p.id)} />)}
    </ol>
  )
  if (!groupByYear) return <div id={id}>{refs(publications)}</div>
  const years = Array.from(new Set(publications.map(p => p.publication_year ?? 0))).sort((a, b) => b - a)
  return (
    <div id={id}>
      {years.map(year => (
        <section key={year} className="year-group" data-group aria-label={year ? `${year}` : 'Undated'}>
          <h2 className="year-label">{year || 'Undated'}</h2>
          {refs(publications.filter(p => (p.publication_year ?? 0) === year))}
        </section>
      ))}
    </div>
  )
}
