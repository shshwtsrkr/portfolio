import AdminNav from '@/components/AdminNav'
import AdminStage from '@/components/admin/AdminStage'
import DitherChrome from '@/components/site/DitherChrome'
import PressFeedback from '@/components/site/PressFeedback'
import { isSupabaseConfigured } from '@/lib/dev-data'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const devMode = !isSupabaseConfigured()

  return (
    <div className="a-desk">
      <div className="a-page-sheet">
        <span className="a-fiducial a-fiducial-tl" aria-hidden="true" />
        <span className="a-fiducial a-fiducial-tr" aria-hidden="true" />

        <AdminNav devMode={devMode} />

        <div className="a-main-col">
          <AdminStage>
            {devMode && (
              <p className="a-dev-banner">
                Dev mode: Supabase isn&apos;t configured, so sign-in is skipped and nothing saves.
              </p>
            )}
            {children}
          </AdminStage>

          <footer className="a-footer">
            <span>Portfolio admin</span>
            <span className="a-footer-keys">
              <kbd>0</kbd>–<kbd>6</kbd> jump · <kbd>t</kbd> theme · <kbd>⌘S</kbd> save
            </span>
          </footer>
        </div>
      </div>

      <DitherChrome />
      <PressFeedback />
    </div>
  )
}
