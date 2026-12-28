'use client'

import { useState } from 'react'

/* A row of actions with one toggle that opens a panel underneath (abstracts, post bodies). The panel's content
   is rendered on the server and passed in, so only this toggle ships as JavaScript. */
export default function Expander({ id, label, openLabel, actions, children, extra, rowClass = 'actions' }: {
  id: string; label: string; openLabel?: string; actions?: React.ReactNode; extra?: React.ReactNode; children: React.ReactNode; rowClass?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className={rowClass}>
        {actions}
        <button type="button" className="act" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>
          {open && openLabel ? openLabel : label}
          <svg className="chev" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
            <path d="M2.5 4.25L6 7.75L9.5 4.25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
        </button>
        {extra}
      </div>
      <div className="collapsible" data-open={open} id={id} inert={!open}>
        <div>{children}</div>
      </div>
    </>
  )
}
