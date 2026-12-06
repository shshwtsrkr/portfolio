import Link from 'next/link'
import type { Metadata } from 'next'
import { MdArrowBack, MdSearch } from 'react-icons/md'
import './(public)/portfolio.css'
import Chrome from '@/components/site/Chrome'
import Page from '@/components/site/Page'
import SearchTrigger from '@/components/site/SearchTrigger'

export const metadata: Metadata = { title: 'Not found' }

export default function NotFound() {
  return (
    <Chrome>
      <Page className="lost">
        <p className="eyebrow">Error 404</p>
        <h1 className="lost-title">This page didn’t make the final draft.</h1>
        <p className="lost-note">It may have moved, been renamed, or been cut by Reviewer 2. Search is quicker than guessing:</p>
        <div className="hero-actions">
          <SearchTrigger className="btn filled"><MdSearch size={18} aria-hidden="true" />Search the site</SearchTrigger>
          <Link className="btn outlined" href="/" transitionTypes={['nav-back']}><MdArrowBack size={18} aria-hidden="true" />Back to the start</Link>
        </div>
      </Page>
    </Chrome>
  )
}
