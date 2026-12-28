import Image from 'next/image'
import Link from 'next/link'
import Page, { Empty } from '@/components/site/Page'
import Hero from '@/components/home/Hero'
import PixelIcon from '@/components/site/PixelIcon'
import { MdInline } from '@/components/Markdown'
import { getPublicPageData } from '@/lib/public-page-data'
import { buildNews } from '@/lib/news'
import { parseEmptyMessages, pubSlug, venueAbbr, venueTone } from '@/lib/format'
import { parseFeaturedPublicationIds, selectHighlightedPublications } from '@/lib/highlights'
import { HL_THUMB } from '@/lib/figure'
import { newestFirst } from '@/lib/refs'
import { pubTopic, TOPIC_LABEL } from '@/lib/topics'

export const revalidate = 3600

const stripMd = (s?: string | null) =>
  (s || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`~#]/g, '').replace(/\s+/g, ' ').trim()

/* Two-speed homepage:
   - Hero: identity, 3-line focus/affiliations, bio, direct links, portrait
   - 01 Selected Publications: 3-column visual showcase with color-coded venue pills
   - 02 Recent: tight single-line milestone feed */
export default async function HomePage() {
  const data = await getPublicPageData()
  const { profile, publications } = data
  const empty = parseEmptyMessages(profile?.empty_messages)
  const pubs = newestFirst(publications)

  const featuredIds = parseFeaturedPublicationIds(profile?.oneliner_config)
  const featured = selectHighlightedPublications(pubs, featuredIds, 3)

  const news = buildNews(data, 4)

  return (
    <Page className="home">
      <Hero profile={profile} />

      <section className="section" id="highlights" aria-labelledby="h-research">
        <div className="section-head">
          <h2 className="section-eyebrow" id="h-research">
            <span className="section-num tabular" aria-hidden="true">01</span>
            <span>Highlights</span>
          </h2>
          {pubs.length > 0 && (
            <Link className="section-more" href="/publications" scroll={false} transitionTypes={['nav-forward']}>
              All publications ({pubs.length}) <PixelIcon name="arrow" size={11} />
            </Link>
          )}
        </div>

        {featured.length > 0 ? (
          <div className="hl-grid">
            {featured.map(pub => {
              const abbr = pub.venue ? venueAbbr(pub.venue) : ''
              const tone = venueTone(pub.venue)
              const year = pub.publication_year ? String(pub.publication_year) : ''
              const topicLabel = TOPIC_LABEL[pubTopic(pub)]
              const title = stripMd(pub.title)
              const paperHref = `/publications/${pubSlug(pub)}`

              return (
                <Link key={pub.id} href={paperHref} scroll={false} className="hl-card">
                  {pub.thumbnail_url && (
                    <div className="hl-thumb bit-frame">
                      <Image src={pub.thumbnail_url} alt="" {...HL_THUMB} priority />
                    </div>
                  )}
                  <div className="hl-meta">
                    <span className={`venue-pill v-${tone}`}>
                      {abbr || topicLabel}
                    </span>
                    {year && <span className="hl-year tabular">{year}</span>}
                  </div>
                  <h3 className="hl-title">{title}</h3>
                </Link>
              )
            })}
          </div>
        ) : (
          <Empty text={empty.publications || 'Nothing published yet.'} />
        )}
      </section>

      {news.length > 0 && (
        <section className="section" id="timeline" aria-labelledby="h-news">
          <div className="section-head">
            <h2 className="section-eyebrow" id="h-news">
              <span className="section-num tabular" aria-hidden="true">02</span>
              <span>Recent</span>
            </h2>
            <Link className="section-more" href="/experience" scroll={false} transitionTypes={['nav-forward']}>
              Work <PixelIcon name="arrow" size={11} />
            </Link>
          </div>
          <div>
            {news.map(item => {
              const dateLabel = [item.year, item.month].filter(Boolean).join(' ')
              const content = (
                <>
                  <span className="ledger-date tabular">{dateLabel}</span>
                  <span><MdInline>{item.text}</MdInline></span>
                  {item.work ? <PixelIcon name="arrow" size={11} /> : <span />}
                </>
              )
              return item.href ? (
                <Link key={item.key} href={item.href} scroll={false} className="news-row is-link">
                  {content}
                </Link>
              ) : (
                <div key={item.key} className="news-row">{content}</div>
              )
            })}
          </div>
        </section>
      )}
    </Page>
  )
}
