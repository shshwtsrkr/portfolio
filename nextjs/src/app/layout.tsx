import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Newsreader } from 'next/font/google'
import { getSiteUrl } from '@/lib/site-url'
import './globals.css'

// Editorial serif (variable optical size, normal + italic) for display headings, publication titles, and subtle italics.
const serif = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

// Crisp Swiss neo-grotesque for interface chrome, navigation, metadata, and scannable body prose.
const sans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

// Technical monospace with tabular lining numerals for years, dates, venues, BibTeX, and keyboard shortcuts.
const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

const description =
  'Researcher in computer vision, VLMs, and medical imaging — multimodal learning, domain generalization, and AI systems.'

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: 'Shashwat Sarkar', template: '%s · Shashwat Sarkar' },
  description,
  openGraph: {
    type: 'website',
    siteName: 'Shashwat Sarkar',
    title: 'Shashwat Sarkar',
    description,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shashwat Sarkar',
    description,
  },
}

// Browser toolbar colour: the head script below keeps it in step with the active theme.
export const viewport: Viewport = { themeColor: '#F6F6F9' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const supabaseOrigin = (() => {
    try { return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : null } catch { return null }
  })()

  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        {supabaseOrigin && <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />}
        {/* Default to crisp archival light mode on first visit, and remember any visitor toggle in localStorage. */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            var root = document.documentElement;
            function saved(){ try { var t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : null; } catch(e){ return null; } }
            function sync(){
              var m = document.querySelector('meta[name="theme-color"]');
              if (m) m.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#090908' : '#F6F6F9');
            }
            root.setAttribute('data-theme', saved() || 'light');
            document.addEventListener('DOMContentLoaded', sync);
            new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
          })();
        `}} />
      </head>
      <body>{children}</body>
    </html>
  )
}
