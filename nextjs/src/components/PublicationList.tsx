import Image from 'next/image'
import { MdCode, MdFormatQuote, MdLink, MdNorthEast, MdOutlineDescription } from 'react-icons/md'
import { Md, MdInline } from '@/components/Markdown'
import Expander from '@/components/site/Expander'
import CopyButton from '@/components/site/CopyButton'
import { bibtex, isFinalStatus, markAuthor, venueAbbr, venueName } from '@/lib/format'
import { THUMB } from '@/lib/figure'
import { fold } from '@/lib/search'
import { pubTopic, TOPIC_LABEL } from '@/lib/topics'
import type { Publication } from '@/types'

function Ref({ pub, margin, me }: { pub: Publication; margin: boolean; me: string }) {
  const links = [
    ...(pub.show_pdf_button && pub.pdf_url ? [{ label: 'Paper', href: pub.pdf_url, icon: MdOutlineDescription }] : []),
    ...(pub.show_code_button && pub.code_url ? [{ label: 'Code', href: pub.code_url, icon: MdCode }] : []),
    ...(pub.show_doi_button && pub.doi ? [{ label: 'DOI', href: `https://doi.org/${pub.doi}`, icon: MdLink }] : []),
  ]
  const topic = pubTopic(pub)
  const abbr = venueAbbr(pub.venue)
  const actions = (
    <>
      {links.map(link => {
        const Icon = link.icon
        return <a key={link.label} className="act" href={link.href} target="_blank" rel="noopener noreferrer"><Icon size={16} aria-hidden="true" />{link.label}<MdNorthEast className="trail" size={12} aria-hidden="true" /></a>
      })}
      <CopyButton className="act" text={bibtex(pub)} toast="BibTeX copied. Happy citing." doneLabel="Copied" title="Copy a BibTeX entry for this paper"><MdFormatQuote size={16} aria-hidden="true" />Cite</CopyButton>
    </>
  )
  const cites = pub.show_citations && !!pub.citation_count ? <span className="ref-cites">{pub.citation_count} citations</span> : null
  return (
    <li id={`pub-${pub.id}`} data-work={`pub-${pub.id}`} data-item data-topic={topic}
      data-q={fold([pub.title, pub.authors, pub.venue, abbr, venueName(pub.venue), pub.publication_year, pub.status, TOPIC_LABEL[topic], pub.abstract_text, pub.doi].filter(Boolean).join(' '))}
      className={`ref${pub.thumbnail_url ? ' has-fig' : ''}${margin ? '' : ' bare'}`}>
      {margin && <span className="ref-n is-date">{pub.publication_year || ''}</span>}
      <div className="ref-body">
        <h3 className="ref-title"><MdInline>{pub.title}</MdInline></h3>
        {pub.authors && <p className="ref-authors">{markAuthor(pub.authors, me).map((p, i) => p.me ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>)}</p>}
        <p className="ref-meta">
          {pub.venue && <abbr className="venue" title={venueName(pub.venue)}>{abbr}</abbr>}
          {pub.venue && <span className="ref-venue">{venueName(pub.venue)}</span>}
          <span className={`topic t-${topic}`}><i className="topic-dot" aria-hidden="true" />{TOPIC_LABEL[topic]}</span>
          {pub.status && !isFinalStatus(pub.status) && <span className="status">{pub.status}</span>}
        </p>
        {pub.abstract_text
          ? <Expander id={`abstract-${pub.id}`} label="Abstract" actions={actions} extra={cites}><div className="panel prose"><Md>{pub.abstract_text}</Md></div></Expander>
          : <div className="actions">{actions}{cites}</div>}
      </div>
      {pub.thumbnail_url && (
        <button type="button" className="ref-fig" data-figure={pub.thumbnail_url} data-title={pub.title} aria-label={`Enlarge figure: ${pub.title}`}>
          <Image src={pub.thumbnail_url} alt="" {...THUMB} />
        </button>
      )}
    </li>
  )
}

/* Papers: title, authors (you in bold), venue · topic, then Paper / Code / Cite / Abstract. The year sits in the
   margin, or, on the Research page, in the sticky heading of each year's group. */
export default function PublicationList({ publications, groupByYear, me, id }: {
  publications: Publication[]; groupByYear?: boolean; me: string; id?: string
}) {
  const refs = (list: Publication[]) => <ol className="refs">{list.map(p => <Ref key={p.id} pub={p} margin={!groupByYear} me={me} />)}</ol>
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
