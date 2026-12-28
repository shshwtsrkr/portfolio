import { ImageResponse } from 'next/og'
import { getPublicPageData } from '@/lib/public-page-data'
import { DEFAULT_NAME, roleOf } from '@/lib/profile'
import { venueAbbr, venueTone } from '@/lib/format'

export const alt = 'Shashwat Sarkar — AI & ML Research Portfolio'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 3600

const PILL_BG: Record<string, string> = {
  blue: '#2B5EA7',
  green: '#2D7A4D',
  purple: '#5D3EA8',
  slate: '#4E5566',
}

/* Archival 1200×630 Open Graph card rendered in the exact design language of the site:
   cool archival desk (#F6F6F9), crisp white lab sheet (#FFFFFF), 4px vermilion top rule (#C84B31),
   serif identity, subheading, and semantic venue pills for instant recognition when shared. */
export default async function OpenGraphImage() {
  const { profile, publications } = await getPublicPageData()
  const name = profile?.name || DEFAULT_NAME
  const role = roleOf(profile)

  const seenVenues = new Set<string>()
  const venues: Array<{ label: string; bg: string }> = []
  for (const pub of publications) {
    if (!pub.venue) continue
    const abbr = venueAbbr(pub.venue)
    if (!abbr || abbr === '—' || seenVenues.has(abbr)) continue
    seenVenues.add(abbr)
    venues.push({ label: abbr, bg: PILL_BG[venueTone(pub.venue)] || PILL_BG.slate })
    if (venues.length >= 4) break
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F6F6F9',
          padding: '44px 56px',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#FFFFFF',
            border: '1px solid #E2E2E9',
            borderTop: '4px solid #C84B31',
            padding: '54px 64px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontFamily: 'monospace',
                fontSize: '20px',
                color: '#636376',
                letterSpacing: '0.02em',
              }}
            >
              <span style={{ width: '10px', height: '10px', background: '#C84B31', display: 'flex' }} />
              <span>{name.toLowerCase()}</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              {venues.map(v => (
                <span
                  key={v.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '6px 14px',
                    borderRadius: '3px',
                    background: v.bg,
                    color: '#FFFFFF',
                    fontFamily: 'monospace',
                    fontSize: '18px',
                    fontWeight: 700,
                    letterSpacing: '0.03em',
                  }}
                >
                  {v.label}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div
              style={{
                fontSize: '74px',
                lineHeight: 1.06,
                letterSpacing: '-0.025em',
                color: '#23232D',
                fontWeight: 400,
              }}
            >
              {name}
            </div>
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: '23px',
                lineHeight: 1.5,
                color: '#636376',
                maxWidth: '940px',
              }}
            >
              {role}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '24px',
              borderTop: '1px solid #E2E2E9',
              fontFamily: 'monospace',
              fontSize: '18px',
              color: '#636376',
            }}
          >
            <span>Computer Vision · VLMs · Medical Imaging · AI Systems</span>
            <span style={{ color: '#C84B31' }}>
              {publications.length} {publications.length === 1 ? 'publication' : 'publications'}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
