import type { MetadataRoute } from 'next'
import { getPublicPageData } from '@/lib/public-page-data'
import { pubSlug } from '@/lib/format'
import { getSiteUrl } from '@/lib/site-url'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl()
  const { publications, blogs } = await getPublicPageData()
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/publications`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/experience`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/projects`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ...(blogs.length > 0
      ? [{ url: `${base}/blogs`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 }]
      : []),
  ]

  const paperRoutes: MetadataRoute.Sitemap = publications.map(pub => ({
    url: `${base}/publications/${pubSlug(pub)}`,
    lastModified: pub.updated_at ? new Date(pub.updated_at) : now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }))

  return [...staticRoutes, ...paperRoutes]
}
