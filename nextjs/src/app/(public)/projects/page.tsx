import type { Metadata } from 'next'
import Page, { Empty, PageHead } from '@/components/site/Page'
import ProjectList from '@/components/ProjectList'
import ListFilter from '@/components/site/ListFilter'
import { getPublicPageData } from '@/lib/public-page-data'
import { parseEmptyMessages } from '@/lib/format'
import { projectTopic, topicCounts } from '@/lib/topics'

export const revalidate = 3600
export const metadata: Metadata = { title: 'Projects' }

export default async function ProjectsPage() {
  const { profile, projects } = await getPublicPageData()
  return (
    <Page>
      <PageHead n={3} title="Projects" count={projects.length} />
      <ListFilter listId="projects" noun="projects" total={projects.length} minimum={3} topics={topicCounts(projects.map(projectTopic))} />
      {projects.length
        ? <ProjectList id="projects" projects={projects} />
        : <Empty text={parseEmptyMessages(profile?.empty_messages).projects || 'Nothing here yet.'} />}
    </Page>
  )
}
