'use client'

import { openSearch } from '@/lib/search-client'

export default function SearchTrigger({ className, query, children }: { className?: string; query?: string; children: React.ReactNode }) {
  return <button type="button" className={className} onClick={() => openSearch(query)}>{children}</button>
}
