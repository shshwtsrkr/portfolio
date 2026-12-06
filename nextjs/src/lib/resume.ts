// Warm the CV on hover so the viewer tab opens from cache instead of waiting on the upstream fetch.
let warmed = ''
export function warmResume(href: string) {
  if (warmed === href) return
  warmed = href
  fetch(href, { priority: 'low' } as RequestInit).catch(() => { warmed = '' })
}
