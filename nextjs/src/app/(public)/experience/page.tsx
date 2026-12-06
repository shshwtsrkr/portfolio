import type { Metadata } from 'next'
import { MdNorthEast, MdOutlineVerified } from 'react-icons/md'
import Page, { Empty, PageHead } from '@/components/site/Page'
import ExperienceList from '@/components/ExperienceList'
import { getPublicPageData } from '@/lib/public-page-data'
import { parseSectionLabels, shortDate } from '@/lib/format'

export const revalidate = 60
export const metadata: Metadata = { title: 'Experience' }

export default async function ExperiencePage() {
  const { profile, experiences, certifications } = await getPublicPageData()
  const note = parseSectionLabels(profile?.section_labels).experience || 'Where I’ve worked and what I did there, newest first.'
  return (
    <Page>
      <PageHead n={3} title="Experience" note={note} />
      {experiences.length ? <ExperienceList experiences={experiences} /> : <Empty text="Nothing here yet." />}
      {certifications.length > 0 && (
        <section className="block" id="certifications" aria-labelledby="h-certs">
          <h2 id="h-certs" className="block-title">Certifications</h2>
          <ol className="refs">
            {certifications.map(c => (
              <li key={c.id} id={`cert-${c.id}`} className="ref">
                <span className="ref-n is-date">{shortDate(c.issued_date)}</span>
                <div className="ref-body">
                  <h3 className="ref-title"><MdOutlineVerified className="cert-icon" size={20} aria-hidden="true" />{c.name}</h3>
                  <p className="ref-meta"><span>{c.issuer}</span>{c.expires_date && <span>valid to {shortDate(c.expires_date)}</span>}</p>
                  {c.credential_url && <div className="actions"><a className="act" href={c.credential_url} target="_blank" rel="noopener noreferrer">Verify credential<MdNorthEast className="trail" size={12} aria-hidden="true" /></a></div>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </Page>
  )
}
