/** Canonical site origin used for metadataBase, Open Graph, sitemap.xml, and robots.txt. */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.CANONICAL_HOST ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL

  if (!raw) return 'http://localhost:3000'
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  return normalized.replace(/\/+$/, '')
}
