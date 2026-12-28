import './portfolio.css'
import Chrome from '@/components/site/Chrome'

export const revalidate = 3600

/* The bar, footer and site-wide helpers live here, not in the page, so they survive route changes. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <Chrome>{children}</Chrome>
}
