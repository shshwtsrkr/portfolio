import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Not found' }

/* Lightweight root 404 fallback (rendered inside RootLayout's NotFoundBoundary on every route,
   so it intentionally avoids <Chrome> and DB queries to keep HTML & RSC payloads lean). */
export default function NotFound() {
  return (
    <main style={{ maxWidth: 640, margin: '14vh auto', padding: '0 24px', fontFamily: 'var(--font-text)' }}>
      <p style={{ margin: 0, fontFamily: 'var(--font-code)', fontSize: '0.75rem', color: 'var(--accent-main)' }}>
        Error 404
      </p>
      <h1 style={{ margin: '0.5rem 0 0', fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(2rem, 4vw, 2.6rem)', lineHeight: 1.1 }}>
        This page didn’t make the final draft.
      </h1>
      <p style={{ margin: '0.9rem 0 1.5rem', color: 'var(--ink-secondary)', fontSize: '0.95rem' }}>
        It may have moved, been renamed, or been cut by Reviewer 2.
      </p>
      <Link
        href="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          height: 34,
          padding: '0 0.9rem',
          border: '1px solid var(--border-default)',
          fontFamily: 'var(--font-code)',
          fontSize: '0.78rem',
          color: 'var(--ink-primary)',
          textDecoration: 'none',
        }}
      >
        ← Back to home
      </Link>
    </main>
  )
}
