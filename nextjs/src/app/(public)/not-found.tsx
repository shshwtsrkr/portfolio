import Link from 'next/link'
import type { Metadata } from 'next'
import Page from '@/components/site/Page'
import SearchTrigger from '@/components/site/SearchTrigger'
import PixelIcon from '@/components/site/PixelIcon'

export const metadata: Metadata = { title: 'Not found' }

/* Public 404 page: already wrapped by (public)/layout.tsx's <Chrome>, so zero duplicate chrome! */
export default function PublicNotFound() {
  return (
    <Page className="lost">
      <p className="eyebrow">Error 404</p>
      <h1 className="lost-title">This page didn’t make the final draft.</h1>
      <p className="lost-note">It may have moved, been renamed, or been cut by Reviewer 2. Search is quicker than guessing:</p>
      <div className="hero-actions">
        <SearchTrigger className="bit-btn is-accent">
          <PixelIcon name="search" size={12} />
          Search the site
        </SearchTrigger>
        <Link className="bit-btn" href="/" scroll={false} transitionTypes={['nav-back']}>
          ← Back to the start
        </Link>
      </div>
    </Page>
  )
}
