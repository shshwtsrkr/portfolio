'use client'

import { useState } from 'react'
import { MdExpandMore } from 'react-icons/md'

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
          {open && openLabel ? openLabel : label}<MdExpandMore className="chev" size={16} aria-hidden="true" />
        </button>
        {extra}
      </div>
      <div className="collapsible" data-open={open} id={id} inert={!open}>
        <div>{children}</div>
      </div>
    </>
  )
}
