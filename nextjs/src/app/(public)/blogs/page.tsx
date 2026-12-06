import type { Metadata } from 'next'
import Page, { Empty, PageHead } from '@/components/site/Page'
import WritingList from '@/components/WritingList'
import ListFilter from '@/components/site/ListFilter'
import { getPublicPageData } from '@/lib/public-page-data'
import { parseEmptyMessages, parseSectionLabels } from '@/lib/format'

export const revalidate = 60
export const metadata: Metadata = { title: 'Writing' }

export default async function WritingPage() {
  const { profile, blogs } = await getPublicPageData()
  const note = parseSectionLabels(profile?.section_labels).blogs || 'Notes and longer write-ups.'
  return (
    <Page>
      <PageHead n={4} title="Writing" note={note} count={blogs.length} />
      <ListFilter listId="posts" noun="posts" total={blogs.length} />
      {blogs.length ? <WritingList id="posts" blogs={blogs} /> : <Empty text={parseEmptyMessages(profile?.empty_messages).blogs || 'Nothing here yet.'} />}
    </Page>
  )
}
