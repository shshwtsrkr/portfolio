import type { Metadata } from 'next'
import Page, { Empty, PageHead } from '@/components/site/Page'
import PublicationList from '@/components/PublicationList'
import ListFilter from '@/components/site/ListFilter'
import { getPublicPageData } from '@/lib/public-page-data'
import { parseEmptyMessages } from '@/lib/format'
import { DEFAULT_NAME } from '@/lib/profile'
import { pubTopic, topicCounts } from '@/lib/topics'
import { newestFirst } from '@/lib/refs'

export const revalidate = 3600
export const metadata: Metadata = { title: 'Research' }

export default async function ResearchPage() {
  const { profile, publications } = await getPublicPageData()
  return (
    <Page>
      <PageHead n={1} title="Research" count={publications.length} />
      <ListFilter listId="papers" noun="papers" total={publications.length} minimum={3} topics={topicCounts(publications.map(pubTopic))} />
      {publications.length
        ? <PublicationList id="papers" publications={newestFirst(publications)} groupByYear me={profile?.name || DEFAULT_NAME} />
        : <Empty text={parseEmptyMessages(profile?.empty_messages).publications || 'Nothing published yet.'} />}
    </Page>
  )
}
