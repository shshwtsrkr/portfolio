import type { SearchItem } from '@/lib/search'

let index: Promise<SearchItem[]> | null = null
/** The site index, fetched once per visit (a static file on the CDN). */
export function loadIndex(): Promise<SearchItem[]> {
  return index ??= fetch('/search.json').then(r => (r.ok ? r.json() : Promise.reject())).catch(() => { index = null; return [] })
}
export function openSearch(query = '') {
  window.dispatchEvent(new CustomEvent('open-search', { detail: query }))
}
