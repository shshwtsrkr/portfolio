import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans } from 'next/font/google'
import './globals.css'

// IBM Plex Sans, weight axis only (latin): an engineered grotesque with true tabular figures, so numbers line up
// like instrument dials without a monospace font. Next builds a size-matched fallback so the swap doesn't shift layout.
const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'Shashwat Sarkar', template: '%s · Shashwat Sarkar' },
  description: 'Researcher in medical imaging and computer vision — multimodal learning, domain generalization, and scene text recognition.',
}

// Browser toolbar colour: the head script below keeps it in step with the active theme.
export const viewport: Viewport = { themeColor: '#F7F7F5' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={sans.variable}>
      <head>
        {/* Set the theme before first paint: a saved choice wins, otherwise follow the device, live (see
            lib/theme.ts for the toggle side). Also keeps the browser toolbar colour matched to the theme. */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            var root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
            function saved(){ try { var t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : null; } catch(e){ return null; } }
            function apply(){ root.setAttribute('data-theme', saved() || (mq.matches ? 'dark' : 'light')); }
            function sync(){
              var m = document.querySelector('meta[name="theme-color"]');
              if (m) m.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#0D0D0E' : '#F7F7F5');
            }
            apply();
            mq.addEventListener('change', function(){ if (!saved()) apply(); });
            document.addEventListener('DOMContentLoaded', sync);
            new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
          })();
        `}} />
      </head>
      <body>{children}</body>
    </html>
  )
}
