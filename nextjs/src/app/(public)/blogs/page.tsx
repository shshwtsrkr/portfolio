import type { Metadata } from 'next'
import Page, { Empty, PageHead } from '@/components/site/Page'
import WritingList from '@/components/WritingList'
import ListFilter from '@/components/site/ListFilter'
import { getPublicPageData } from '@/lib/public-page-data'
import { parseEmptyMessages } from '@/lib/format'

export const revalidate = 3600
export const metadata: Metadata = { title: 'Blogs' }

export default async function BlogsPage() {
  const { profile, blogs } = await getPublicPageData()
  return (
    <Page>
      <PageHead n={4} title="Blogs" count={blogs.length} />
      <ListFilter listId="posts" noun="posts" total={blogs.length} />
      {blogs.length ? <WritingList id="posts" blogs={blogs} /> : <Empty text={parseEmptyMessages(profile?.empty_messages).blogs || 'Nothing here yet.'} />}
    </Page>
  )
}
