import Image from 'next/image'
import { Md } from '@/components/Markdown'
import CvLink from '@/components/site/CvLink'
import EmailSplitButton from '@/components/site/EmailSplitButton'
import Expander from '@/components/site/Expander'
import PixelIcon, { type SpriteName } from '@/components/site/PixelIcon'
import { plain } from '@/components/site/Identity'
import { resumeHref } from '@/lib/format'
import { DEFAULT_ABOUT, DEFAULT_NAME, emailOf, roleOf, safeJson, socialsOf } from '@/lib/profile'
import type { Profile } from '@/types'

interface Highlight { word: string }
function splitHighlights(text: string, highlights: Highlight[]) {
  let parts: Array<{ text: string; hit?: boolean }> = [{ text }]
  for (const highlight of highlights) {
    const word = highlight.word?.trim()
    if (!word) continue
    const re = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    parts = parts.flatMap(part =>
      part.hit
        ? [part]
        : part.text.split(re).filter(Boolean).map(value => ({
            text: value,
            hit: value.toLowerCase() === word.toLowerCase(),
          })),
    )
  }
  return parts
}

const SOCIAL_SPRITE: Record<string, SpriteName> = {
  googlescholar: 'scholar',
  scholar: 'scholar',
  github: 'github',
  linkedin: 'linkedin',
  x: 'x',
  twitter: 'x',
}

/* Two-speed editorial hero: warm greeting, single-line role & affiliation subhead, concise bio,
   tactile 1-bit pixel action buttons (CV, Scholar, GitHub, LinkedIn, X, Email), and crisp portrait. */
export default function Hero({ profile }: { profile: Partial<Profile> | null }) {
  const name = profile?.name || DEFAULT_NAME
  const firstName = name.trim().split(/\s+/)[0] || name
  const cv = resumeHref(profile?.resume_file_url)
  const email = emailOf(profile)
  const socials = socialsOf(profile).filter(s => !s.isMail)
  const cfg = safeJson<{ about_highlights?: Highlight[]; photo_caption?: string }>(profile?.oneliner_config, {})
  const highlights = cfg.about_highlights || []

  const hl = (children: React.ReactNode): React.ReactNode => Array.isArray(children)
    ? children.map((c, i) => typeof c === 'string' ? <span key={i}>{hl(c)}</span> : c)
    : typeof children === 'string'
      ? splitHighlights(children, highlights).map((part, j) =>
          part.hit ? <span key={j} className="serif-em">{part.text}</span> : <span key={j}>{part.text}</span>)
      : children

  const md = {
    p: ({ children }: { children?: React.ReactNode }) => <p>{hl(children)}</p>,
    li: ({ children }: { children?: React.ReactNode }) => <li>{hl(children)}</li>,
  }

  const [lead, ...rest] = (profile?.about || DEFAULT_ABOUT).trim().split(/\n\s*\n/)
  const roleParts = plain(roleOf(profile)).split(/\s*[·|]\s*/).filter(Boolean)

  return (
    <header className={`hero${profile?.profile_image_url ? '' : ' no-photo'}`} aria-label="About">
      <div className="hero-text">
        <h1 className="hero-name">Hi, I’m {firstName}.</h1>

        {roleParts.length > 0 && (
          <p className="hero-affiliation">
            {roleParts.map((part, idx) => (
              <span key={part}>
                {idx > 0 && <span className="dot">·</span>}
                {part}
              </span>
            ))}
          </p>
        )}

        <div className="hero-bio prose">
          <Md components={md}>{lead}</Md>
          {rest.length > 0 && (
            <Expander id="abstract-more" label="Read more" openLabel="Show less" rowClass="abstract-toggle">
              <div className="prose hero-bio-more"><Md components={md}>{rest.join('\n\n')}</Md></div>
            </Expander>
          )}
        </div>

        <div className="hero-ctls" aria-label="Primary links">
          {cv && (
            <CvLink className="bit-btn is-accent" href={cv}>
              <PixelIcon name="cv" size={12} />
              CV
            </CvLink>
          )}
          {socials.map(s => (
            <a key={s.href} className="bit-btn" href={s.href} target="_blank" rel="noopener noreferrer">
              <PixelIcon name={SOCIAL_SPRITE[s.key] || 'link'} size={12} />
              {s.label === 'Google Scholar' ? 'Scholar' : s.label}
            </a>
          ))}
          {email && <EmailSplitButton email={email} />}
        </div>
      </div>

      {profile?.profile_image_url && (
        <figure className="hero-portrait">
          <div className="hero-portrait-frame bit-frame">
            <Image
              src={profile.profile_image_url}
              alt={`Portrait of ${name}`}
              width={420}
              height={525}
              sizes="(max-width: 780px) 128px, 204px"
              quality={90}
              priority
            />
          </div>
        </figure>
      )}
    </header>
  )
}
