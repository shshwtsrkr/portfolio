import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Page from '@/components/site/Page'
import { Md, MdInline } from '@/components/Markdown'
import CopyButton from '@/components/site/CopyButton'
import CopyUrlButton from '@/components/site/CopyUrlButton'
import PixelIcon from '@/components/site/PixelIcon'
import { getPublicPageData } from '@/lib/public-page-data'
import { bibtex, isFinalStatus, markAuthor, pubSlug, venueAbbr, venueName, venueTone } from '@/lib/format'
import { DEFAULT_NAME } from '@/lib/profile'
import { newestFirst } from '@/lib/refs'
import { pubTopic, TOPIC_LABEL } from '@/lib/topics'

export const revalidate = 3600

function findPaper(pubs: ReturnType<typeof newestFirst>, slug: string) {
  const exact = pubs.findIndex(p => pubSlug(p) === slug)
  if (exact >= 0) return exact
  return pubs.findIndex(p => String(p.id) === slug || `pub-${p.id}` === slug)
}

export async function generateStaticParams() {
  const { publications } = await getPublicPageData()
  return publications.map(p => ({ slug: pubSlug(p) }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { publications } = await getPublicPageData()
  const pubs = newestFirst(publications)
  const idx = findPaper(pubs, slug)
  const pub = idx >= 0 ? pubs[idx] : null
  if (!pub) return { title: 'Publication' }
  const plainTitle = pub.title.replace(/[*_`~#]/g, '').trim()
  return {
    title: plainTitle,
    description: pub.abstract_text?.slice(0, 160) || `${plainTitle} — ${venueName(pub.venue)}`,
  }
}

export default async function PublicationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { profile, publications } = await getPublicPageData()
  const me = profile?.name || DEFAULT_NAME
  const pubs = newestFirst(publications)
  const idx = findPaper(pubs, slug)
  if (idx < 0) notFound()

  const pub = pubs[idx]
  const newer = idx > 0 ? pubs[idx - 1] : null
  const older = idx < pubs.length - 1 ? pubs[idx + 1] : null

  const abbr = pub.venue ? venueAbbr(pub.venue) : ''
  const fullVenue = pub.venue ? venueName(pub.venue) : ''
  const tone = venueTone(pub.venue)
  const statusBadge = pub.status && !isFinalStatus(pub.status) ? pub.status : null
  const topic = pubTopic(pub)
  const pdfUrl = pub.show_pdf_button && pub.pdf_url ? pub.pdf_url : null
  const codeUrl = pub.show_code_button && pub.code_url ? pub.code_url : null
  const doiUrl = pub.show_doi_button && pub.doi ? `https://doi.org/${pub.doi}` : null
  const bib = bibtex(pub)

  return (
    <Page className="paper-page">
      <nav className="paper-crumbs" aria-label="Breadcrumb">
        <Link href="/publications" scroll={false} className="paper-crumb-back">
          <span aria-hidden="true">←</span> Research
        </Link>
        {pub.publication_year && (
          <>
            <span className="paper-crumb-sep" aria-hidden="true">/</span>
            <span className="tabular">{pub.publication_year}</span>
          </>
        )}
      </nav>

      <header className="paper-header">
        <h1 className="paper-title"><MdInline>{pub.title}</MdInline></h1>

        {pub.authors && (
          <p className="paper-authors">
            {markAuthor(pub.authors, me).map((p, i) =>
              p.me ? <span key={i} className="author-me">{p.text}</span> : <span key={i}>{p.text}</span>,
            )}
          </p>
        )}

        <div className="pub-meta-line paper-meta">
          {abbr && <span className={`venue-pill v-${tone}`}>{abbr}</span>}
          {fullVenue && fullVenue !== abbr && <span className="pub-venue-full">{fullVenue}</span>}
          {pub.publication_year && <span className="pub-year-inline tabular">{pub.publication_year}</span>}
          {statusBadge && <span className="venue-pill v-coral">{statusBadge}</span>}
          <span className={`topic t-${topic}`}>
            <i className="topic-dot" aria-hidden="true" />
            {TOPIC_LABEL[topic]}
          </span>
          {pub.show_citations && !!pub.citation_count && (
            <span className="ref-cites">{pub.citation_count} citations</span>
          )}
        </div>

        <div className="paper-actions">
          {pdfUrl && (
            <a className="bit-btn is-accent" href={pdfUrl} target="_blank" rel="noopener noreferrer">
              <PixelIcon name="paper" size={12} />
              Paper
            </a>
          )}
          {codeUrl && (
            <a className="bit-btn" href={codeUrl} target="_blank" rel="noopener noreferrer">
              <PixelIcon name="code" size={12} />
              Code
            </a>
          )}
          {doiUrl && (
            <a className="bit-btn" href={doiUrl} target="_blank" rel="noopener noreferrer">
              <PixelIcon name="link" size={12} />
              DOI
            </a>
          )}
          <CopyUrlButton />
        </div>
      </header>

      {pub.thumbnail_url && (
        <figure className="paper-figure">
          <button
            type="button"
            className="paper-fig-btn"
            data-figure={pub.thumbnail_url}
            data-title={pub.title}
            aria-label={`Enlarge figure: ${pub.title}`}
          >
            <div className="paper-fig-frame bit-frame">
              <Image
                src={pub.thumbnail_url}
                alt={`Overview figure from ${pub.title}`}
                width={1080}
                height={675}
                sizes="(max-width: 984px) 92vw, 888px"
                priority
              />
            </div>
          </button>
        </figure>
      )}

      {pub.abstract_text && (
        <section className="section paper-section" aria-labelledby="h-abstract">
          <div className="section-head">
            <h2 className="section-eyebrow" id="h-abstract">
              <span className="section-num tabular" aria-hidden="true">01</span>
              <span>Abstract</span>
            </h2>
          </div>
          <div className="paper-abstract prose">
            <Md>{pub.abstract_text}</Md>
          </div>
        </section>
      )}

      <section className="section paper-section" aria-labelledby="h-bibtex">
        <div className="section-head">
          <h2 className="section-eyebrow" id="h-bibtex">
            <span className="section-num tabular" aria-hidden="true">{pub.abstract_text ? '02' : '01'}</span>
            <span>BibTeX</span>
          </h2>
          <CopyButton
            className="bit-btn is-sm"
            text={bib}
            toast="BibTeX copied."
            doneLabel="Copied"
          >
            <PixelIcon name="copy" size={11} />
            Copy
          </CopyButton>
        </div>
        <div className="paper-bibtex">
          <pre className="bibtex-pre">{bib}</pre>
        </div>
      </section>

      {(newer || older) && (
        <nav className="paper-pager" aria-label="More papers">
          {newer ? (
            <Link href={`/publications/${pubSlug(newer)}`} scroll={false} className="paper-pager-link">
              <span className="paper-pager-dir">← Newer</span>
              <strong className="paper-pager-title"><MdInline>{newer.title}</MdInline></strong>
            </Link>
          ) : <span />}
          {older ? (
            <Link href={`/publications/${pubSlug(older)}`} scroll={false} className="paper-pager-link is-next">
              <span className="paper-pager-dir">Older →</span>
              <strong className="paper-pager-title"><MdInline>{older.title}</MdInline></strong>
            </Link>
          ) : <span />}
        </nav>
      )}
    </Page>
  )
}
