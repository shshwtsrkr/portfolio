import { MdDownload } from 'react-icons/md'
import Nav from '@/components/site/Nav'
import Search from '@/components/site/Search'
import Toaster from '@/components/site/Toaster'
import FigureViewer from '@/components/site/FigureViewer'
import CopyButton from '@/components/site/CopyButton'
import CvLink from '@/components/site/CvLink'
import { getPublicPageData } from '@/lib/public-page-data'
import { resumeHref, shortDate } from '@/lib/format'
import { DEFAULT_NAME, emailOf, roleOf, socialsOf } from '@/lib/profile'

/* Everything around a page: the sidebar, the footer, and the site-wide pieces that wait in the background
   (search palette, snackbar, figure viewer). Shared by the public layout and the 404 page. */
export default async function Chrome({ children }: { children: React.ReactNode }) {
  const data = await getPublicPageData()
  const { profile, blogs, publications, projects } = data
  const name = profile?.name || DEFAULT_NAME
  const email = emailOf(profile)
  const cv = resumeHref(profile?.resume_file_url)
  const now = data.experiences.filter(e => e.is_current || !e.end_date).map(e => `${e.role}, ${e.company}`)
  const stamps = [profile, ...data.experiences, ...publications, ...projects, ...blogs].map(x => x?.updated_at).filter(Boolean) as string[]
  const updated = stamps.length ? shortDate(stamps.sort().at(-1)!.slice(0, 10)) : ''
  const socials = socialsOf(profile).filter(s => !s.isMail)
  return (
    <div className="site">
      <Nav name={name} role={roleOf(profile)} now={now} showWriting={blogs.length > 0}
        counts={{ '/publications': publications.length, '/projects': projects.length, '/blogs': blogs.length }}>
        <div className="side-actions">
          {cv && <CvLink className="btn filled" href={cv} download={`${name.replace(/\s+/g, '_')}_CV.pdf`}><MdDownload size={18} aria-hidden="true" />CV</CvLink>}
          {email && <CopyButton className="btn outlined" text={email} toast={`Copied ${email}`} doneLabel="Copied" title={`Copy ${email}`}>Copy email</CopyButton>}
        </div>
        <ul className="side-links" aria-label="Elsewhere">
          {socials.map(s => { const Icon = s.icon; return <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" title={s.label}><Icon size={17} aria-hidden="true" /><span>{s.label}</span></a></li> })}
        </ul>
        <p className="side-foot">Press <kbd>/</kbd> to search, <kbd>0</kbd>–<kbd>{blogs.length ? 4 : 3}</kbd> to jump.</p>
      </Nav>
      <div className="main-col">
        {children}
        <footer className="footer">
          <span>© {new Date().getFullYear()} {name}</span>
          {email && <a href={`mailto:${email}`}>{email}</a>}
          {updated && <span>Last revised {updated}</span>}
        </footer>
      </div>
      <Search />
      <Toaster />
      <FigureViewer />
    </div>
  )
}
