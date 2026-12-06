import Image from 'next/image'
import { MdCode, MdNorthEast, MdOutlineLaunch } from 'react-icons/md'
import { Md, MdInline } from '@/components/Markdown'
import { shortDate } from '@/lib/format'
import { THUMB } from '@/lib/figure'
import { fold } from '@/lib/search'
import { projectTopic, TOPIC_LABEL } from '@/lib/topics'
import type { Project } from '@/types'

const tags = (s?: string) => (s || '').split(/\s*[,·|]\s*/).map(t => t.trim()).filter(Boolean)

/* Projects in the same rhythm as the references: date in the margin, then title, topic and stack, what it is, links. */
export default function ProjectList({ projects, id }: { projects: Project[]; id?: string }) {
  return (
    <ol className="refs" id={id}>
      {projects.map(project => {
        const links = [
          ...(project.show_code_button && project.github_url ? [{ label: 'Code', href: project.github_url, icon: MdCode }] : []),
          ...(project.show_live_demo_button && project.live_url ? [{ label: 'Live demo', href: project.live_url, icon: MdOutlineLaunch }] : []),
        ]
        const status = project.status && !/^completed$/i.test(project.status) ? project.status : ''
        const topic = projectTopic(project)
        return (
          <li key={project.id} id={`proj-${project.id}`} data-work={`proj-${project.id}`} data-item data-topic={topic}
            data-q={fold([project.title, project.technologies, project.description, project.status, project.completed_date, TOPIC_LABEL[topic]].filter(Boolean).join(' '))}
            className={`ref${project.preview_image_url ? ' has-fig' : ''}`}>
            <span className="ref-n is-date">{shortDate(project.completed_date) || '—'}</span>
            <div className="ref-body">
              <h3 className="ref-title"><MdInline>{project.title}</MdInline></h3>
              <p className="ref-meta">
                <span className={`topic t-${topic}`}><i className="topic-dot" aria-hidden="true" />{TOPIC_LABEL[topic]}</span>
                {tags(project.technologies).map(t => <span key={t} className="tag">{t}</span>)}
                {status && <span className="status">{status}</span>}
              </p>
              {project.description && <div className="ref-desc prose"><Md>{project.description}</Md></div>}
              {links.length > 0 && <div className="actions">
                {links.map(link => { const Icon = link.icon; return <a key={link.label} className="act" href={link.href} target="_blank" rel="noopener noreferrer"><Icon size={16} aria-hidden="true" />{link.label}<MdNorthEast className="trail" size={12} aria-hidden="true" /></a> })}
              </div>}
            </div>
            {project.preview_image_url && (
              <button type="button" className="ref-fig" data-figure={project.preview_image_url} data-title={project.title} aria-label={`Enlarge preview: ${project.title}`}>
                <Image src={project.preview_image_url} alt="" {...THUMB} />
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
