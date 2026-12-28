import { getPublicPageData } from '@/lib/public-page-data'
import { buildSearchIndex } from '@/lib/search'

// Built at deploy time and refreshed at most once a minute, like the pages: the palette fetches a static file from the CDN.
export const dynamic = 'force-static'
export const revalidate = 3600

export async function GET() {
  return Response.json(buildSearchIndex(await getPublicPageData()))
}
