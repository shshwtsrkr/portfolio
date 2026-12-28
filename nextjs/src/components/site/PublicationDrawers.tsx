'use client'

import Link from 'next/link'
import { useState } from 'react'
import CopyButton from '@/components/site/CopyButton'
import PixelIcon from '@/components/site/PixelIcon'

/* Action bar for a publication row: Abstract links directly to the dedicated paper page
   (/publications/<slug>), while BibTeX expands cleanly inline for instant copying. */
export default function PublicationDrawers({
  id,
  paperHref,
  hasAbstract,
  links,
  bibtexText,
  extra,
}: {
  id: number
  paperHref: string
  hasAbstract?: boolean
  links: React.ReactNode
  bibtexText: string
  extra?: React.ReactNode
}) {
  const [bibOpen, setBibOpen] = useState(false)

  return (
    <>
      <div className="actions">
        {links}
        <Link href={paperHref} scroll={false} className="act">
          <PixelIcon name="abstract" size={11} />
          {hasAbstract ? 'Abstract' : 'Details'}
        </Link>
        <button
          type="button"
          className="act"
          aria-expanded={bibOpen}
          aria-controls={`bibtex-${id}`}
          onClick={() => setBibOpen(cur => !cur)}
        >
          <PixelIcon name="quote" size={11} />
          BibTeX
        </button>
        {extra}
      </div>

      <div className="collapsible" data-open={bibOpen} id={`bibtex-${id}`} inert={!bibOpen}>
        <div>
          <div className="panel bibtex-panel">
            <div className="bibtex-head">
              <span>BibTeX</span>
              <CopyButton
                className="bit-btn is-sm"
                text={bibtexText}
                toast="BibTeX copied."
                doneLabel="Copied"
              >
                <PixelIcon name="copy" size={11} />
                Copy
              </CopyButton>
            </div>
            <pre className="bibtex-pre">{bibtexText}</pre>
          </div>
        </div>
      </div>
    </>
  )
}
