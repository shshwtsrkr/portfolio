import type { Metadata } from 'next'
import Page, { Empty, PageHead } from '@/components/site/Page'
import ExperienceList from '@/components/ExperienceList'
import PixelIcon from '@/components/site/PixelIcon'
import { getPublicPageData } from '@/lib/public-page-data'
import { shortDate } from '@/lib/format'

export const revalidate = 3600
export const metadata: Metadata = { title: 'Work' }

export default async function ExperiencePage() {
  const { experiences, certifications } = await getPublicPageData()
  return (
    <Page>
      <PageHead n={2} title="Work" />
      {experiences.length ? <ExperienceList experiences={experiences} /> : <Empty text="Nothing here yet." />}
      {certifications.length > 0 && (
        <section className="block" id="certifications" aria-labelledby="h-certs">
          <div className="block-head">
            <h2 id="h-certs" className="block-title">Certifications</h2>
          </div>
          <ol className="refs">
            {certifications.map(c => (
              <li key={c.id} id={`cert-${c.id}`} className="ref">
                <span className="ref-n is-date">{shortDate(c.issued_date)}</span>
                <div className="ref-body">
                  <h3 className="ref-title"><PixelIcon name="cert" size={14} className="cert-icon" />{c.name}</h3>
                  <p className="ref-meta"><span>{c.issuer}</span>{c.expires_date && <span>valid to {shortDate(c.expires_date)}</span>}</p>
                  {c.credential_url && (
                    <div className="actions">
                      <a className="act" href={c.credential_url} target="_blank" rel="noopener noreferrer">
                        <PixelIcon name="link" size={11} />
                        Verify credential
                      </a>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </Page>
  )
}
