import Link from 'next/link'
import { MdArrowForward, MdContentCopy } from 'react-icons/md'
import Page, { Empty } from '@/components/site/Page'
import Hero from '@/components/home/Hero'
import Recently from '@/components/home/Recently'
import ResearchMap from '@/components/ResearchMap'
import PublicationList from '@/components/PublicationList'
import CopyButton from '@/components/site/CopyButton'
import { getPublicPageData } from '@/lib/public-page-data'
import { buildNews } from '@/lib/news'
import { pubTopic, toWorkPoints } from '@/lib/topics'
import { bibtex, parseEmptyMessages } from '@/lib/format'
import { DEFAULT_NAME } from '@/lib/profile'
import { newestFirst } from '@/lib/refs'

// Static, refreshed at most once a minute after admin edits.
export const revalidate = 60
// The landing page lists every paper while the list is short; past this, the newest and a link to the rest.
const ON_LANDING = 8

/* Landing, in the order a busy reader needs it: who and where, the bio, the papers themselves,
   then the map of all work beside what happened recently. Detail lives on the section pages. */
export default async function HomePage() {
  const data = await getPublicPageData()
  const { profile, publications, projects, experiences } = data
  const empty = parseEmptyMessages(profile?.empty_messages)
  const pubs = newestFirst(publications)
  const shown = pubs.slice(0, ON_LANDING)
  return (
    <Page className="home">
      <Hero profile={profile} experiences={experiences} topics={publications.map(pubTopic)} />
      <section className="block" aria-labelledby="h-pubs">
        <div className="block-head">
          <h2 id="h-pubs" className="block-title">Publications<span className="page-count">{publications.length || ''}</span></h2>
          {publications.length > 1 && (
            <CopyButton className="act" text={pubs.map(bibtex).join('\n\n')} toast={`BibTeX for all ${publications.length} papers copied.`} doneLabel="Copied all" title="Copy BibTeX for every paper">
              <MdContentCopy size={15} aria-hidden="true" />BibTeX for all
            </CopyButton>
          )}
        </div>
        {shown.length
          ? <PublicationList publications={shown} me={profile?.name || DEFAULT_NAME} />
          : <Empty text={empty.publications || 'Nothing published yet.'} />}
        {publications.length > 0 && (
          <Link className="more-link" href="/publications" transitionTypes={['nav-forward']}>
            {publications.length > ON_LANDING ? `All ${publications.length} papers` : 'Filter by topic, read abstracts'} on the Research page<MdArrowForward size={16} aria-hidden="true" />
          </Link>
        )}
      </section>
      <section className="block fig-row" aria-label="Research map and recent news">
        <ResearchMap points={toWorkPoints(publications, projects)} />
        <Recently news={buildNews(data, 6)} />
      </section>
    </Page>
  )
}
