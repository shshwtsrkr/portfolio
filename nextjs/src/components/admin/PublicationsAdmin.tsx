'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Publication } from '@/types'
import { venueAbbr, venueTone } from '@/lib/format'
import { parseOnelinerConfig } from '@/lib/highlights'
import { createClient } from '@/lib/supabase'
import { snackbar } from '@/components/Material'
import PixelIcon from '@/components/site/PixelIcon'
import ImageUpload from './ImageUpload'
import { Button, Empty, IconButton, MONTHS, PageHeader, pushLive, Select, Sheet, StatusChip, Switch, TextField, useCrud } from './m3'

const STATUS_OPTIONS = ['Under Preparation', 'Submitted', 'Under Review', 'Accepted', 'Published']
const EMPTY: Partial<Publication> = {
  title: '', authors: '', venue: '', publication_year: new Date().getFullYear(),
  abstract_text: '', doi: '', pdf_url: '', code_url: '', thumbnail_url: '',
  show_citations: false, citation_count: 0, display_order: 0, is_published: false,
  is_featured: false, show_pdf_button: true, show_code_button: false, show_doi_button: true,
}
const byOrder = (a: Publication, b: Publication) =>
  (a.display_order || 0) - (b.display_order || 0) || (b.publication_year || 0) - (a.publication_year || 0)

export default function PublicationsAdmin({
  initialPublications,
  profileId,
  initialFeaturedIds = [],
  devMode,
}: {
  initialPublications: Publication[]
  profileId?: number | null
  initialFeaturedIds?: number[]
  devMode?: boolean
}) {
  const router = useRouter()
  const supabase = createClient()
  const hasMonthColumn = initialPublications.some(p => 'publication_month' in p)
  const hasFeaturedColumn = initialPublications.some(p => 'is_featured' in p)

  const { items, setItems, editing, setEditing, saving, save, remove, togglePublished, dialog } = useCrud(
    'publications',
    initialPublications,
    byOrder,
    devMode,
    'Paper',
  )

  const [featuredIds, setFeaturedIds] = useState<number[]>(() =>
    hasFeaturedColumn
      ? initialPublications.filter(p => p.is_featured).map(p => p.id)
      : initialFeaturedIds,
  )
  const [drawerFeatured, setDrawerFeatured] = useState(false)
  const [busyHighlightId, setBusyHighlightId] = useState<number | null>(null)

  const isHighlighted = (pub: Publication) =>
    hasFeaturedColumn ? !!pub.is_featured : featuredIds.includes(pub.id)

  const persistFeaturedIds = async (nextIds: number[]): Promise<boolean> => {
    if (devMode) {
      setFeaturedIds(nextIds)
      snackbar('Dev mode: highlight changes are local only.')
      return false
    }
    if (!profileId) {
      snackbar('Profile record not found; create your profile first.')
      return false
    }
    // Re-read the latest oneliner_config so we never overwrite concurrent profile edits.
    const { data: current, error: readErr } = await supabase
      .from('profile')
      .select('oneliner_config')
      .eq('id', profileId)
      .single()
    if (readErr) {
      snackbar(`Couldn't read profile settings: ${readErr.message}`)
      return false
    }
    const nextConfig = {
      ...parseOnelinerConfig(current?.oneliner_config),
      featured_publication_ids: nextIds,
    }
    const { data, error } = await supabase
      .from('profile')
      .update({ oneliner_config: nextConfig })
      .eq('id', profileId)
      .select('id')
    if (error) {
      snackbar(`Couldn't update highlights: ${error.message}`)
      return false
    }
    if (!data?.length) {
      snackbar('Nothing changed: your sign-in may have expired. Sign out and back in, then try again.')
      return false
    }
    setFeaturedIds(nextIds)
    return true
  }

  const toggleHighlight = async (pub: Publication) => {
    if (busyHighlightId !== null) return
    const next = !isHighlighted(pub)

    if (devMode) {
      setFeaturedIds(prev => (next ? [...prev.filter(id => id !== pub.id), pub.id] : prev.filter(id => id !== pub.id)))
      return snackbar('Dev mode: highlight changes are off.')
    }

    setBusyHighlightId(pub.id)
    try {
      if (hasFeaturedColumn) {
        const { data, error } = await supabase
          .from('publications')
          .update({ is_featured: next })
          .eq('id', pub.id)
          .select('id, is_featured')
        if (error) {
          snackbar(`Couldn't update highlight: ${error.message}`)
          return
        }
        if (!data?.length) {
          snackbar('Nothing changed: your sign-in may have expired.')
          return
        }
        setItems(list => list.map(x => (x.id === pub.id ? { ...x, is_featured: next } : x)))
        setFeaturedIds(prev => (next ? [...prev.filter(id => id !== pub.id), pub.id] : prev.filter(id => id !== pub.id)))
      } else {
        const nextIds = next
          ? [...featuredIds.filter(id => id !== pub.id), pub.id]
          : featuredIds.filter(id => id !== pub.id)
        const ok = await persistFeaturedIds(nextIds)
        if (!ok) return
      }

      if (await pushLive()) {
        snackbar(next ? 'Pinned to Home highlights.' : 'Removed from Home highlights.')
      }
      router.refresh()
    } finally {
      setBusyHighlightId(null)
    }
  }

  const set = (patch: Partial<Publication>) => setEditing({ ...editing, ...patch })

  const openNew = () => {
    setDrawerFeatured(false)
    setEditing({ ...EMPTY })
  }

  const openEdit = (pub: Publication) => {
    setDrawerFeatured(isHighlighted(pub))
    setEditing({ ...pub })
  }

  const handleSave = () => {
    void save(
      row => {
        if (hasFeaturedColumn) return { ...row, is_featured: drawerFeatured }
        const { is_featured: _f, ...rest } = row
        void _f
        return rest
      },
      async saved => {
        if (hasFeaturedColumn) {
          setFeaturedIds(prev =>
            drawerFeatured
              ? [...prev.filter(id => id !== saved.id), saved.id]
              : prev.filter(id => id !== saved.id),
          )
          return
        }
        const wasPinned = featuredIds.includes(saved.id)
        if (drawerFeatured !== wasPinned) {
          const nextIds = drawerFeatured
            ? [...featuredIds.filter(id => id !== saved.id), saved.id]
            : featuredIds.filter(id => id !== saved.id)
          await persistFeaturedIds(nextIds)
        }
      },
    )
  }

  const handleRemove = (pub: Publication) => {
    void remove(pub, pub.title, async removed => {
      if (!hasFeaturedColumn && featuredIds.includes(removed.id)) {
        await persistFeaturedIds(featuredIds.filter(id => id !== removed.id))
      }
    })
  }

  const pinnedLiveCount = items.filter(p => p.is_published !== false && isHighlighted(p)).length

  return (
    <>
      <PageHeader title="Research" subtitle="Papers shown on Research, paper detail pages, and Home 01 Highlights.">
        <Button icon={<PixelIcon name="plus" size={12} />} onClick={openNew}>New paper</Button>
      </PageHeader>

      {items.length > 0 && (
        <div className="a-list-bar">
          <span>
            {pinnedLiveCount > 0 ? (
              <><strong>{pinnedLiveCount}</strong> {pinnedLiveCount === 1 ? 'paper' : 'papers'} pinned to Home 01 Highlights.</>
            ) : (
              <>No papers pinned yet — Home auto-selects the top 3 papers with figures.</>
            )}
          </span>
          <span>Click the star on any paper to pin or unpin.</span>
        </div>
      )}

      {items.length ? (
        <ul className="a-list">
          {items.map(pub => {
            const pinned = isHighlighted(pub)
            const tone = venueTone(pub.venue)
            return (
              <li key={pub.id} className="a-list-item">
                <span className={`a-list-lead${pub.thumbnail_url ? ' has-thumb' : ''}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {pub.thumbnail_url ? <img src={pub.thumbnail_url} alt="" /> : <PixelIcon name="papers" size={16} />}
                </span>
                <div className="a-list-body">
                  <div className="a-list-title">{pub.title}</div>
                  <div className="a-list-meta">
                    {pub.venue && <span className={`a-venue-pill v-${tone}`}>{venueAbbr(pub.venue)}</span>}
                    <span>{[pub.publication_year, pub.status].filter(Boolean).join(' · ')}</span>
                    <StatusChip published={pub.is_published} />
                    {pinned && (
                      <span className="a-chip hl">
                        <PixelIcon name="starFill" size={10} />
                        Highlight
                      </span>
                    )}
                  </div>
                </div>
                <div className="a-list-actions">
                  <IconButton
                    label={pinned ? 'Remove from Home highlights' : 'Pin to Home highlights'}
                    active={pinned}
                    disabled={busyHighlightId === pub.id}
                    onClick={() => toggleHighlight(pub)}
                  >
                    <PixelIcon name={pinned ? 'starFill' : 'star'} size={13} />
                  </IconButton>
                  <IconButton
                    label={pub.is_published ? 'Hide from site' : 'Show on site'}
                    onClick={() => togglePublished(pub)}
                  >
                    <PixelIcon name={pub.is_published ? 'eyeOff' : 'eye'} size={13} />
                  </IconButton>
                  <IconButton label="Edit" onClick={() => openEdit(pub)}>
                    <PixelIcon name="edit" size={13} />
                  </IconButton>
                  <IconButton label="Delete" danger onClick={() => handleRemove(pub)}>
                    <PixelIcon name="trash" size={13} />
                  </IconButton>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <Empty icon={<PixelIcon name="papers" size={24} />}>No papers yet.</Empty>
      )}

      <Sheet open={!!editing} title={editing?.id ? 'Edit paper' : 'New paper'} onClose={() => setEditing(null)} onSave={handleSave} saving={saving}>
        {editing && <>
          <TextField label="Title" value={editing.title} onChange={v => set({ title: v })} required />
          <TextField label="Authors" value={editing.authors} onChange={v => set({ authors: v })} support="Comma-separated; your name is underlined automatically." />
          <TextField label="Venue" value={editing.venue} onChange={v => set({ venue: v })} support="Conference or journal, e.g. ICPR 2024, EAAI, SN Computer Science" />
          <div className="a-row">
            <TextField label="Year" type="number" value={editing.publication_year} onChange={v => set({ publication_year: Number(v) })} />
            {hasMonthColumn && (
              <Select label="Month" value={editing.publication_month ?? ''} onChange={v => set({ publication_month: v ? Number(v) : null })}
                options={[{ value: '', label: 'From DOI' }, ...MONTHS.map((m, i) => ({ value: i + 1, label: m }))]} />
            )}
            <Select label="Status" value={editing.status ?? ''} onChange={v => set({ status: v })}
              options={[{ value: '', label: '—' }, ...STATUS_OPTIONS.map(s => ({ value: s, label: s }))]} />
          </div>
          <TextField label="Abstract" value={editing.abstract_text} onChange={v => set({ abstract_text: v })} multiline rows={6} support="Markdown; links as [text](https://…)" />
          <ImageUpload label="Figure / thumbnail" value={editing.thumbnail_url || ''} onChange={v => set({ thumbnail_url: v })} devMode={devMode} contextUrl={editing.code_url || ''} />

          <p className="a-drawer-section">Links</p>
          <TextField label="DOI" value={editing.doi} onChange={v => set({ doi: v })} support="e.g. 10.1007/978-3-031-78447-7_15 — also used to find the publication month" />
          <TextField label="Paper / PDF URL" type="url" value={editing.pdf_url} onChange={v => set({ pdf_url: v })} />
          <TextField label="Code URL" type="url" value={editing.code_url} onChange={v => set({ code_url: v })} />

          <p className="a-drawer-section">Display &amp; Highlights</p>
          <div className="a-row">
            <TextField label="Citations" type="number" value={editing.citation_count ?? 0} onChange={v => set({ citation_count: Number(v) })} />
            <TextField label="Display order" type="number" value={editing.display_order ?? 0} onChange={v => set({ display_order: Number(v) })} />
          </div>
          <Switch
            label="Highlight on Home"
            hint="Pin this paper to 01 Highlights on the main page"
            checked={drawerFeatured}
            onChange={setDrawerFeatured}
          />
          <div className="a-switches">
            <Switch label="Show on site" checked={!!editing.is_published} onChange={v => set({ is_published: v })} />
            <Switch label="Show citations" checked={!!editing.show_citations} onChange={v => set({ show_citations: v })} />
            <Switch label="Paper button" checked={!!editing.show_pdf_button} onChange={v => set({ show_pdf_button: v })} />
            <Switch label="Code button" checked={!!editing.show_code_button} onChange={v => set({ show_code_button: v })} />
            <Switch label="DOI button" checked={!!editing.show_doi_button} onChange={v => set({ show_doi_button: v })} />
          </div>
        </>}
      </Sheet>
      {dialog}
    </>
  )
}
