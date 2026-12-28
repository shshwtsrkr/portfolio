'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/* Calm 170ms route settle matching the public site's <Page> transition without sideways jitter. */
export default function AdminStage({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <main id="admin-main" key={pathname} className="a-main a-page-enter" tabIndex={-1}>
      {children}
    </main>
  )
}
