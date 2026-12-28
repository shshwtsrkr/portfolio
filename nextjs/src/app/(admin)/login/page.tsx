'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'
import BrandMark, { type BrandSprite } from '@/components/site/BrandMark'
import UtilityIcon from '@/components/site/UtilityIcon'
import PixelIcon from '@/components/site/PixelIcon'
import DitherChrome from '@/components/site/DitherChrome'
import PressFeedback from '@/components/site/PressFeedback'
import { createClient } from '@/lib/supabase'
import { toggleTheme } from '@/lib/theme'

const BND_CYCLE: BrandSprite[] = ['mask', 'squint', 'quirk']
const readTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light') as 'light' | 'dark'
function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

export default function LoginPage() {
  const theme = useSyncExternalStore(watchTheme, readTheme, () => 'light' as const)
  const [sprite, setSprite] = useState<BrandSprite>('mask')

  const signInWithGitHub = async () => {
    await createClient().auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/api/auth/callback` },
    })
  }

  return (
    <div className="a-login-desk">
      <main className="a-login-main a-page-enter">
        <div className="a-login-card">
          <span className="a-fiducial a-fiducial-tl" aria-hidden="true" />
          <span className="a-fiducial a-fiducial-tr" aria-hidden="true" />

          <div className="a-login-top">
            <button
              type="button"
              className={`a-brand-link${sprite !== 'mask' ? ' is-bnd' : ''}`}
              aria-label="Portfolio admin"
              onClick={() => setSprite(prev => BND_CYCLE[(BND_CYCLE.indexOf(prev) + 1) % BND_CYCLE.length])}
            >
              <span className="a-brand-mark" aria-hidden="true">
                <BrandMark variant={sprite} size={20} />
              </span>
              <span>admin</span>
            </button>

            <button
              type="button"
              className="a-util-btn"
              onClick={e => toggleTheme({ clientX: e.clientX, clientY: e.clientY })}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <UtilityIcon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
            </button>
          </div>

          <h1>Sign in</h1>
          <p>Use your GitHub account to manage publications, work, projects, and profile.</p>

          <button type="button" onClick={signInWithGitHub} className="a-btn filled">
            <PixelIcon name="github" size={14} />
            Continue with GitHub
          </button>

          <Link href="/" className="a-login-back">
            ← Back to portfolio
          </Link>
        </div>
      </main>

      <DitherChrome />
      <PressFeedback />
    </div>
  )
}
