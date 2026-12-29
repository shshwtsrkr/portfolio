import Nav from '@/components/site/Nav'
import Search from '@/components/site/Search'
import Toaster from '@/components/site/Toaster'
import FigureViewer from '@/components/site/FigureViewer'
import ShortcutsModal, { ShortcutsTrigger } from '@/components/site/ShortcutsModal'
import DitherChrome from '@/components/site/DitherChrome'
import DeskDrawings from '@/components/site/DeskDrawings'
import PressFeedback from '@/components/site/PressFeedback'
import SwipeNav from '@/components/site/SwipeNav'
import { getPublicPageData } from '@/lib/public-page-data'
import { shortDate } from '@/lib/format'
import { DEFAULT_NAME } from '@/lib/profile'

/* Crisp white archival sheet resting on a subtle organic-masked drafting desk with
   quiet monochrome technical margin sketches, corner fiducials, and a full-width
   ordered Bayer-dither horizon grounding the bottom of the desk. */
export default async function Chrome({ children }: { children: React.ReactNode }) {
  const data = await getPublicPageData()
  const { profile, blogs, publications, projects } = data
  const name = profile?.name || DEFAULT_NAME
  const stamps = [profile, ...data.experiences, ...publications, ...projects, ...blogs]
    .map(x => x?.updated_at)
    .filter(Boolean) as string[]
  const updated = stamps.length ? shortDate(stamps.sort().at(-1)!.slice(0, 10)) : ''

  return (
    <div className="desk">
      <div className="scroll-progress" aria-hidden="true" />
      <DeskDrawings />

      <div className="sheet">
        <span className="fiducial fiducial-tl" aria-hidden="true" />
        <span className="fiducial fiducial-tr" aria-hidden="true" />

        <Nav name={name} showWriting={blogs.length > 0} />

        <div className="main-column">
          {children}
          <footer className="site-footer">
            <span>{name}{updated ? ` · Updated ${updated}` : ''}</span>
            <ShortcutsTrigger />
          </footer>
        </div>
      </div>

      <DitherChrome />

      <PressFeedback />
      <SwipeNav showWriting={blogs.length > 0} />
      <Search />
      <ShortcutsModal showWriting={blogs.length > 0} />
      <Toaster />
      <FigureViewer />
    </div>
  )
}
