'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { snackbar } from '@/components/Material'
import PixelIcon from '@/components/site/PixelIcon'
import { Button, IconButton, PageHeader, pushLive, Select, TextField, useSaveShortcut } from './m3'
import { createClient } from '@/lib/supabase'
import type { Profile, EmptyMessages, SectionLabels } from '@/types'
import { parseEmptyMessages, parseSectionLabels } from '@/lib/format'
import { parseOnelinerConfig } from '@/lib/highlights'
import ImageUpload from './ImageUpload'

const ACCENT = '#C84B31'

function parseArr<T>(v: unknown, fallback: T[]): T[] {
  if (Array.isArray(v)) return v as T[]
  if (typeof v === 'string') { try { const p = JSON.parse(v); return Array.isArray(p) ? p : fallback } catch { return fallback } }
  return fallback
}

interface Highlight { word: string; color: string }
interface SocialRow { platform: string; url: string }

const PLATFORMS = [
  { value: 'github', label: 'GitHub' },
  { value: 'googlescholar', label: 'Google Scholar' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'x', label: 'X (Twitter)' },
  { value: 'email', label: 'Email' },
  { value: 'website', label: 'Website' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'medium', label: 'Medium' },
]

export default function ProfileAdmin({ initialProfile, devMode }: { initialProfile: Profile | null; devMode?: boolean }) {
  const router = useRouter()
  const supabase = createClient()

  const [id] = useState(initialProfile?.id)
  const [name, setName] = useState(initialProfile?.name || '')
  const [title, setTitle] = useState(initialProfile?.title || '')
  const [about, setAbout] = useState(initialProfile?.about || '')
  const [imageUrl, setImageUrl] = useState(initialProfile?.profile_image_url || '')
  const [resumeUrl, setResumeUrl] = useState(initialProfile?.resume_file_url || '')
  const [socials, setSocials] = useState<SocialRow[]>(
    parseArr<SocialRow>(initialProfile?.socials, []).map((s) => ({ platform: s.platform || 'github', url: s.url || '' }))
  )
  const initialOneliner = parseOnelinerConfig(initialProfile?.oneliner_config)
  const [aboutHighlights, setAboutHighlights] = useState<string[]>(
    (Array.isArray(initialOneliner.about_highlights) ? (initialOneliner.about_highlights as Highlight[]) : [])
      .map((h) => h.word)
      .filter(Boolean)
  )
  const initialEmpty = parseEmptyMessages(initialProfile?.empty_messages)
  const [emptyMsgs, setEmptyMsgs] = useState<EmptyMessages>({
    blogs: initialEmpty.blogs || '',
    projects: initialEmpty.projects || '',
    publications: initialEmpty.publications || '',
  })
  const initialLabels = parseSectionLabels(initialProfile?.section_labels)
  const [labels, setLabels] = useState<SectionLabels>({
    experience: initialLabels.experience || '',
    publications: initialLabels.publications || '',
    projects: initialLabels.projects || '',
    blogs: initialLabels.blogs || '',
  })

  const [saving, setSaving] = useState(false)

  const save = async () => {
    if (devMode) return snackbar('Dev mode: saving is off. Connect Supabase and sign in.')
    setSaving(true)

    // Preserve any fields inside oneliner_config (such as featured_publication_ids) updated elsewhere.
    let latestOneliner = initialOneliner
    if (id) {
      const { data: current } = await supabase.from('profile').select('oneliner_config').eq('id', id).single()
      if (current?.oneliner_config) latestOneliner = parseOnelinerConfig(current.oneliner_config)
    }

    const payload = {
      name,
      title,
      about,
      profile_image_url: imageUrl || null,
      resume_file_url: resumeUrl || null,
      socials: socials.filter((s) => s.url.trim()),
      oneliner_config: {
        ...latestOneliner,
        about_highlights: aboutHighlights.filter(Boolean).map((word) => ({ word, color: ACCENT })),
      },
      empty_messages: {
        blogs: emptyMsgs.blogs || '',
        projects: emptyMsgs.projects || '',
        publications: emptyMsgs.publications || '',
      },
      section_labels: {
        experience: labels.experience || '',
        publications: labels.publications || '',
        projects: labels.projects || '',
        blogs: labels.blogs || '',
      },
    }

    const { data, error } = id
      ? await supabase.from('profile').update(payload).eq('id', id).select('id')
      : await supabase.from('profile').insert(payload).select('id')
    setSaving(false)
    if (error) return snackbar(`Couldn't save: ${error.message}`)
    if (!data?.length) return snackbar('Nothing changed: your sign-in may have expired. Sign out and back in, then try again.')
    if (await pushLive()) snackbar('Profile saved and live.')
    router.refresh()
  }

  useSaveShortcut(() => { if (!saving) save() })

  const setSocial = (i: number, patch: Partial<SocialRow>) => setSocials(socials.map((s, idx) => (idx === i ? { ...s, ...patch } : s)))
  const moveSocial = (i: number, by: number) => { const n = [...socials]; [n[i + by], n[i]] = [n[i], n[i + by]]; setSocials(n) }

  return (
    <>
      <PageHeader sticky title="Profile" subtitle="Your identity, bio, portrait, links, and résumé on the home page.">
        <Button icon={<PixelIcon name="save" size={12} />} onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </PageHeader>

      <section className="a-card">
        <h2>Basics</h2>
        <div className="a-stack">
          <ImageUpload label="Photo" value={imageUrl} onChange={setImageUrl} devMode={devMode} round />
          <TextField label="Name" value={name} onChange={setName} required />
          <TextField label="Subheading" value={title} onChange={setTitle} required support="Shown under your greeting, e.g. Research Collaborator at SMIT · AI & Infra Engineer at NCompass" />
          <MarkdownField label="About" value={about} onChange={setAbout} rows={8}
            hint="Markdown: a blank line starts a new paragraph, **bold**, links as [text](https://…). Select text and press the link button to wrap it." />
          <div>
            <span className="a-label">Highlighted phrases</span>
            <ListEditor items={aboutHighlights} setItems={setAboutHighlights} placeholder="e.g. computer vision" addLabel="Add phrase" />
            <span className="a-field-support" style={{ margin: '8px 0 0' }}>Must match the About text exactly; shown in the accent colour.</span>
          </div>
          {about && (
            <div>
              <span className="a-label">Preview</span>
              <MarkdownPreview text={about} words={aboutHighlights.filter(Boolean)} />
            </div>
          )}
          <TextField label="Résumé URL" type="url" value={resumeUrl} onChange={setResumeUrl} support="Link to a PDF; Google Drive share links work." />
        </div>
      </section>

      <section className="a-card">
        <h2>Social links</h2>
        <p className="a-card-sub">Shown as tactile buttons under your bio, in this order.</p>
        <div className="a-repeat">
          {socials.map((s, i) => (
            <div key={i} className="a-repeat-row">
              <Select label="Platform" value={s.platform} onChange={v => setSocial(i, { platform: v })} options={PLATFORMS} />
              <TextField label={s.platform === 'email' ? 'Email address' : 'URL'} value={s.url} onChange={v => setSocial(i, { url: v })} />
              <div className="a-list-actions">
                <IconButton label="Move up" disabled={i === 0} onClick={() => moveSocial(i, -1)}>
                  <PixelIcon name="up" size={12} />
                </IconButton>
                <IconButton label="Move down" disabled={i === socials.length - 1} onClick={() => moveSocial(i, 1)}>
                  <PixelIcon name="down" size={12} />
                </IconButton>
                <IconButton label="Remove" danger onClick={() => setSocials(socials.filter((_, idx) => idx !== i))}>
                  <PixelIcon name="close" size={11} />
                </IconButton>
              </div>
            </div>
          ))}
          <div>
            <Button variant="text" icon={<PixelIcon name="plus" size={11} />} onClick={() => setSocials([...socials, { platform: 'github', url: '' }])}>
              Add link
            </Button>
          </div>
        </div>
      </section>

      <section className="a-card">
        <h2>Empty page messages</h2>
        <p className="a-card-sub">Shown when a section has no published entries yet.</p>
        <div className="a-stack">
          <TextField label="Research" value={emptyMsgs.publications} onChange={v => setEmptyMsgs({ ...emptyMsgs, publications: v })} />
          <TextField label="Projects" value={emptyMsgs.projects} onChange={v => setEmptyMsgs({ ...emptyMsgs, projects: v })} />
          <TextField label="Blogs" value={emptyMsgs.blogs} onChange={v => setEmptyMsgs({ ...emptyMsgs, blogs: v })} />
        </div>
      </section>

      <section className="a-card">
        <h2>Section metadata</h2>
        <p className="a-card-sub">Optional descriptions stored for section metadata.</p>
        <div className="a-stack">
          <TextField label="Research" value={labels.publications} onChange={v => setLabels({ ...labels, publications: v })} />
          <TextField label="Work" value={labels.experience} onChange={v => setLabels({ ...labels, experience: v })} />
          <TextField label="Projects" value={labels.projects} onChange={v => setLabels({ ...labels, projects: v })} />
          <TextField label="Blogs" value={labels.blogs} onChange={v => setLabels({ ...labels, blogs: v })} />
        </div>
      </section>
    </>
  )
}

function MarkdownPreview({ text, words }: { text: string; words: string[] }) {
  const hl = (children: React.ReactNode): React.ReactNode => Array.isArray(children)
    ? children.map((c, i) => typeof c === 'string' ? <span key={i}>{hl(c)}</span> : c)
    : typeof children === 'string' ? <Highlighted text={children} words={words} /> : children
  return (
    <div className="a-preview">
      <ReactMarkdown components={{ p: ({ children }) => <p>{hl(children)}</p>, li: ({ children }) => <li>{hl(children)}</li> }}>{text}</ReactMarkdown>
    </div>
  )
}

function MarkdownField({ label, value, onChange, rows = 4, hint }: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const insertLink = () => {
    const el = ref.current
    if (!el) return
    const url = window.prompt('Link URL (https://…)')
    if (!url) return
    const { selectionStart: a, selectionEnd: b } = el
    const selected = value.slice(a, b) || 'link text'
    onChange(`${value.slice(0, a)}[${selected}](${url})${value.slice(b)}`)
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1 + selected.length) })
  }
  return (
    <TextField label={label} value={value} onChange={onChange} multiline rows={rows} mono support={hint} inputRef={ref}
      tools={<IconButton label="Insert link" onClick={insertLink}><PixelIcon name="link" size={12} /></IconButton>} />
  )
}

function Highlighted({ text, words }: { text: string; words: string[] }) {
  let parts: { t: string; hl: boolean }[] = [{ t: text, hl: false }]
  for (const w of words) {
    if (!w) continue
    const re = new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    parts = parts.flatMap((p) =>
      p.hl ? [p] : p.t.split(re).filter(Boolean).map((s) => ({ t: s, hl: s.toLowerCase() === w.toLowerCase() }))
    )
  }
  return <>{parts.map((p, i) => p.hl ? <span key={i} className="hl">{p.t}</span> : <span key={i}>{p.t}</span>)}</>
}

function ListEditor({ items, setItems, placeholder, addLabel }: { items: string[]; setItems: (v: string[]) => void; placeholder: string; addLabel: string }) {
  return (
    <div className="a-repeat">
      {items.map((item, i) => (
        <div key={i} className="a-repeat-row single">
          <TextField label="Phrase" value={item} placeholder={placeholder} onChange={v => { const next = [...items]; next[i] = v; setItems(next) }} />
          <IconButton label="Remove" danger onClick={() => setItems(items.filter((_, idx) => idx !== i))}>
            <PixelIcon name="close" size={11} />
          </IconButton>
        </div>
      ))}
      <div>
        <Button variant="text" icon={<PixelIcon name="plus" size={11} />} onClick={() => setItems([...items, ''])}>
          {addLabel}
        </Button>
      </div>
    </div>
  )
}
