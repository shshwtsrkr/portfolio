import Image from 'next/image'
import { Md, MdInline } from '@/components/Markdown'
import PixelIcon, { type SpriteName } from '@/components/site/PixelIcon'
import { shortDate } from '@/lib/format'
import { THUMB } from '@/lib/figure'
import { fold } from '@/lib/search'
import { projectTopic, TOPIC_LABEL } from '@/lib/topics'
import type { Project } from '@/types'

const tags = (s?: string) => (s || '').split(/\s*[,·|]\s*/).map(t => t.trim()).filter(Boolean)

/* Projects sharing the same lab-sheet craft: tabular date, boxed tags, tactile 1-bit links,
   and stepped-corner preview thumbnails. */
export default function ProjectList({ projects, id }: { projects: Project[]; id?: string }) {
  return (
    <ol className="refs" id={id}>
      {projects.map(project => {
        const links: Array<{ label: string; href: string; sprite: SpriteName }> = [
          ...(project.show_code_button && project.github_url ? [{ label: 'Code', href: project.github_url, sprite: 'code' as const }] : []),
          ...(project.show_live_demo_button && project.live_url ? [{ label: 'Demo', href: project.live_url, sprite: 'link' as const }] : []),
        ]
        const status = project.status && !/^completed$/i.test(project.status) ? project.status : ''
        const topic = projectTopic(project)
        const primaryHref = (project.show_code_button && project.github_url) || (project.show_live_demo_button && project.live_url) || null
        return (
          <li
            key={project.id}
            id={`proj-${project.id}`}
            data-work={`proj-${project.id}`}
            data-item
            data-topic={topic}
            data-q={fold([project.title, project.technologies, project.description, project.status, project.completed_date, TOPIC_LABEL[topic]].filter(Boolean).join(' '))}
            className={`ref${project.preview_image_url ? ' has-fig' : ''}`}
          >
            <span className="ref-n is-date">{shortDate(project.completed_date) || '—'}</span>
            <div className="ref-body">
              <h2 className="ref-title">
                {primaryHref
                  ? <a href={primaryHref} target="_blank" rel="noopener noreferrer"><MdInline>{project.title}</MdInline></a>
                  : <MdInline>{project.title}</MdInline>}
              </h2>
              <p className="ref-meta">
                <span className={`topic t-${topic}`}><i className="topic-dot" aria-hidden="true" />{TOPIC_LABEL[topic]}</span>
                {tags(project.technologies).map(t => <span key={t} className="tag">{t}</span>)}
                {status && <span className="status">{status}</span>}
              </p>
              {project.description && <div className="ref-desc prose"><Md>{project.description}</Md></div>}
              {links.length > 0 && (
                <div className="actions">
                  {links.map(link => (
                    <a key={link.label} className="act" href={link.href} target="_blank" rel="noopener noreferrer">
                      <PixelIcon name={link.sprite} size={11} />
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
            {project.preview_image_url && (
              <button
                type="button"
                className="ref-fig"
                data-figure={project.preview_image_url}
                data-title={project.title}
                aria-label={`Enlarge preview: ${project.title}`}
              >
                <div className="pub-fig-inner bit-frame">
                  <Image src={project.preview_image_url} alt="" {...THUMB} />
                </div>
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
