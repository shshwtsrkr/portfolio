import Link from 'next/link'
import PixelIcon, { type SpriteName } from '@/components/site/PixelIcon'
import { createClient } from '@/lib/supabase-server'
import { isSupabaseConfigured, MOCK_PROFILE } from '@/lib/dev-data'
import { parseFeaturedPublicationIds } from '@/lib/highlights'
import { RefreshSiteButton } from '@/components/admin/m3'

const SECTIONS: Array<{
  table: string
  label: string
  href: string
  sprite: SpriteName
  key: string
}> = [
  { table: 'publications', label: 'Research', href: '/admin/publications', sprite: 'papers', key: '2' },
  { table: 'experience', label: 'Work', href: '/admin/experience', sprite: 'work', key: '3' },
  { table: 'projects', label: 'Projects', href: '/admin/projects', sprite: 'code', key: '4' },
  { table: 'certifications', label: 'Certifications', href: '/admin/certifications', sprite: 'cert', key: '5' },
  { table: 'blogs', label: 'Blogs', href: '/admin/blogs', sprite: 'notes', key: '6' },
]

export default async function AdminDashboard() {
  const configured = isSupabaseConfigured()

  const [counts, featuredCount] = await Promise.all([
    Promise.all(SECTIONS.map(async s => {
      if (!configured) return { total: 0, live: 0 }
      const supabase = await createClient()
      const [all, live] = await Promise.all([
        supabase.from(s.table).select('*', { count: 'exact', head: true }),
        supabase.from(s.table).select('*', { count: 'exact', head: true }).eq('is_published', true),
      ])
      return { total: all.count ?? 0, live: live.count ?? 0 }
    })),
    (async () => {
      if (!configured) return parseFeaturedPublicationIds(MOCK_PROFILE.oneliner_config).length
      const supabase = await createClient()
      const { data: profile } = await supabase.from('profile').select('oneliner_config').limit(1).single()
      return parseFeaturedPublicationIds(profile?.oneliner_config).length
    })(),
  ])

  return (
    <>
      <header className="a-head">
        <div>
          <h1>Overview</h1>
          <p>Every save rebuilds the public site automatically.</p>
        </div>
        <div className="a-head-actions"><RefreshSiteButton /></div>
      </header>

      <div className="a-section-head">
        <h2 className="a-section-eyebrow">
          <span className="a-section-num" aria-hidden="true">01</span>
          <span>Sections</span>
        </h2>
      </div>

      <div className="a-stats">
        {SECTIONS.map((s, i) => {
          const { total, live } = counts[i]
          const sub = s.table === 'publications' && featuredCount > 0
            ? `${live} live · ${featuredCount} highlighted`
            : total === live
              ? 'All live'
              : `${live} live · ${total - live} hidden`

          return (
            <Link key={s.table} href={s.href} scroll={false} className="a-stat">
              <div className="a-stat-top">
                <span className="a-stat-ico"><PixelIcon name={s.sprite} size={13} /></span>
                <kbd className="a-stat-key">{s.key}</kbd>
              </div>
              <div>
                <span className="a-stat-num">{total}</span>
                <span className="a-stat-label">{s.label}</span>
                <span className="a-stat-sub">{sub}</span>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="a-section-head">
        <h2 className="a-section-eyebrow">
          <span className="a-section-num" aria-hidden="true">02</span>
          <span>Shortcuts</span>
        </h2>
      </div>

      <div className="a-actions-grid">
        <Link href="/admin/profile" scroll={false} className="a-action">
          <span className="a-action-ico"><PixelIcon name="user" size={13} /></span>
          <span className="a-action-body">
            <strong>Edit profile</strong>
            <span className="a-action-desc">Name, subheading, bio, photo, links, CV</span>
          </span>
          <PixelIcon name="arrow" size={11} className="a-action-arrow" />
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer" className="a-action">
          <span className="a-action-ico"><PixelIcon name="link" size={13} /></span>
          <span className="a-action-body">
            <strong>View live site</strong>
            <span className="a-action-desc">Open the public portfolio in a new tab</span>
          </span>
          <PixelIcon name="arrow" size={11} className="a-action-arrow" />
        </a>
      </div>
    </>
  )
}
