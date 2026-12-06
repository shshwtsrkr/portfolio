import type { Metadata } from 'next'
import Page, { Empty, PageHead } from '@/components/site/Page'
import ProjectList from '@/components/ProjectList'
import ListFilter from '@/components/site/ListFilter'
import { getPublicPageData } from '@/lib/public-page-data'
import { parseEmptyMessages, parseSectionLabels } from '@/lib/format'
import { projectTopic, topicCounts } from '@/lib/topics'

export const revalidate = 60
export const metadata: Metadata = { title: 'Projects' }

export default async function ProjectsPage() {
  const { profile, projects } = await getPublicPageData()
  const note = parseSectionLabels(profile?.section_labels).projects || 'Things I’ve built, with the stack and the code where it’s public.'
  return (
    <Page>
      <PageHead n={2} title="Projects" note={note} count={projects.length} />
      <ListFilter listId="projects" noun="projects" total={projects.length} minimum={3} topics={topicCounts(projects.map(projectTopic))} />
      {projects.length
        ? <ProjectList id="projects" projects={projects} />
        : <Empty text={parseEmptyMessages(profile?.empty_messages).projects || 'Nothing here yet.'} />}
    </Page>
  )
}
