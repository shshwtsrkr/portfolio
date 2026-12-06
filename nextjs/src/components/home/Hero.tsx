import Image from 'next/image'
import Link from 'next/link'
import { MdDownload, MdOutlineEmail } from 'react-icons/md'
import { SiGooglescholar } from 'react-icons/si'
import { Md, MdInline } from '@/components/Markdown'
import CopyButton from '@/components/site/CopyButton'
import CvLink from '@/components/site/CvLink'
import Expander from '@/components/site/Expander'
import { resumeHref } from '@/lib/format'
import { DEFAULT_ABOUT, DEFAULT_NAME, emailOf, roleOf, safeJson, socialsOf } from '@/lib/profile'
import { topicCounts, type Topic } from '@/lib/topics'
import type { Experience, Profile } from '@/types'

interface Highlight { word: string }
function splitHighlights(text: string, highlights: Highlight[]) {
  let parts: Array<{ text: string; hit?: boolean }> = [{ text }]
  for (const highlight of highlights) {
    const word = highlight.word?.trim()
    if (!word) continue
    const re = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    parts = parts.flatMap(part => part.hit ? [part] : part.text.split(re).filter(Boolean).map(value => ({ text: value, hit: value.toLowerCase() === word.toLowerCase() })))
  }
  return parts
}

/* The landing header: photo, name, role, where they work now, research areas (each opens the filtered paper
   list), CV / email / Scholar, then the bio, short by default with the rest one click away. */
export default function Hero({ profile, experiences, topics }: { profile: Partial<Profile> | null; experiences: Experience[]; topics: Topic[] }) {
  const name = profile?.name || DEFAULT_NAME
  const cv = resumeHref(profile?.resume_file_url)
  const email = emailOf(profile)
  const scholar = socialsOf(profile).find(s => s.key === 'googlescholar' || s.key === 'scholar')
  const highlights = safeJson<{ about_highlights?: Highlight[] }>(profile?.oneliner_config, {}).about_highlights || []
  const hl = (children: React.ReactNode): React.ReactNode => Array.isArray(children)
    ? children.map((c, i) => typeof c === 'string' ? <span key={i}>{hl(c)}</span> : c)
    : typeof children === 'string'
      ? splitHighlights(children, highlights).map((part, j) => part.hit ? <strong key={j}>{part.text}</strong> : <span key={j}>{part.text}</span>)
      : children
  const md = { p: ({ children }: { children?: React.ReactNode }) => <p>{hl(children)}</p>, li: ({ children }: { children?: React.ReactNode }) => <li>{hl(children)}</li> }
  const [lead, ...rest] = (profile?.about || DEFAULT_ABOUT).trim().split(/\n\s*\n/)
  // One affiliation per current organisation, newest first.
  const affiliations = [...new Map(experiences.filter(e => e.is_current || !e.end_date)
    .sort((a, b) => (b.start_date || '').localeCompare(a.start_date || ''))
    .map(e => [e.company.trim(), e] as const)).values()]
  const keywords = topicCounts(topics)

  return (
    <header className="hero" aria-label="About">
      {profile?.profile_image_url && (
        <div className="hero-avatar-wrap">
          <Image className="hero-avatar" src={profile.profile_image_url} alt={`Portrait of ${name}`} width={96} height={96} sizes="96px" priority />
        </div>
      )}
      <h1 className="hero-name">{name}</h1>
      <p className="hero-role"><MdInline>{roleOf(profile)}</MdInline></p>
      {affiliations.length > 0 && (
        <ul className="affiliations" aria-label="Currently">
          {affiliations.map(e => (
            <li key={e.id}><span className="aff-role"><MdInline>{e.role}</MdInline></span><span className="aff-at">at</span><Link href={`/experience#exp-${e.id}`} transitionTypes={['nav-forward']}><MdInline>{e.company}</MdInline></Link></li>
          ))}
        </ul>
      )}
      {keywords.length > 0 && (
        <p className="keywords"><span className="kw-label">Research areas</span>
          {keywords.map(k => (
            <Link key={k.key} className={`kw t-${k.key}`} href={`/publications?topic=${k.key}`} transitionTypes={['nav-forward']} title={`${k.count} ${k.count === 1 ? 'paper' : 'papers'} on ${k.label.toLowerCase()}`}>
              <i className="topic-dot" aria-hidden="true" />{k.label}
            </Link>
          ))}
        </p>
      )}
      <div className="hero-actions">
        {cv && <CvLink className="btn filled" href={cv} download={`${name.replace(/\s+/g, '_')}_CV.pdf`}><MdDownload size={18} aria-hidden="true" />Download CV</CvLink>}
        {email && <CopyButton className="btn outlined" text={email} toast={`Copied ${email}. Talk soon.`} doneLabel="Copied to clipboard" title={`Copy ${email}`}><MdOutlineEmail size={18} aria-hidden="true" />Copy email</CopyButton>}
        {scholar && <a className="btn outlined" href={scholar.href} target="_blank" rel="noopener noreferrer"><SiGooglescholar size={16} aria-hidden="true" />Google Scholar</a>}
      </div>
      <section className="abstract" aria-label="Bio">
        <div className="prose hero-bio"><Md components={md}>{lead}</Md></div>
        {rest.length > 0 && (
          <Expander id="abstract-more" label="Read more" openLabel="Show less" rowClass="abstract-toggle">
            <div className="prose hero-bio"><Md components={md}>{rest.join('\n\n')}</Md></div>
          </Expander>
        )}
      </section>
    </header>
  )
}
