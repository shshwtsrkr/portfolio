import type { NextConfig } from 'next'

// Force the canonical domain: requests to any *.vercel.app URL are 308-redirected to CANONICAL_HOST, same
// path. Declared here rather than in proxy.ts so Vercel applies it at the edge without running a function.
// Read at build time; inert until CANONICAL_HOST is set, so local dev is unaffected.
const canonicalHost = process.env.CANONICAL_HOST

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    viewTransition: true,
    optimizePackageImports: ['react-icons'],
  },
  async redirects() {
    const legacy = [
      { source: '/publications', destination: '/research', permanent: true },
      { source: '/publications/:slug', destination: '/research/:slug', permanent: true },
      { source: '/experience', destination: '/work', permanent: true },
    ]
    if (!canonicalHost) return legacy
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: '(?<deployment>.*)\\.vercel\\.app' }],
        destination: `https://${canonicalHost}/:path*`,
        permanent: true,
      },
      ...legacy,
    ]
  },
  images: {
    // Serve AVIF first (40–60% smaller than WebP on technical diagrams & portraits), falling back to WebP.
    formats: ['image/avif', 'image/webp'],
    // Cache optimized figures & portraits for 31 days at the CDN edge (uploaded filenames are immutable).
    minimumCacheTTL: 2678400,
    // Tight breakpoint ladder tailored to our 984px archival sheet so Retina displays don't trigger 2K–4K renders.
    deviceSizes: [640, 828, 1080, 1200, 1440],
    imageSizes: [180, 256, 384, 512],
    // 90 for the portrait (a face shows compression first); everything else uses the default 75.
    qualities: [75, 90],
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: '**.supabase.in' },
    ],
  },
}

export default nextConfig
