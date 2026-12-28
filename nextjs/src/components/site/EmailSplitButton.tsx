'use client'

import { useEffect, useRef, useState } from 'react'
import PixelIcon from '@/components/site/PixelIcon'
import { snackbar } from '@/lib/toast'

/* Sleek archival split control:
   - Left half ("Email"): native mailto: link opening the visitor's mail app
   - Right hairline cap (copy icon): copies the address straight to clipboard with a checkmark + toast */
export default function EmailSplitButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      snackbar(`Copied ${email}`)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      snackbar('Could not copy email.')
    }
  }

  return (
    <span className="bit-split" role="group" aria-label="Email options">
      <a className="bit-btn bit-split-main" href={`mailto:${email}`} aria-label={`Send email to ${email}`}>
        <PixelIcon name="mail" size={12} />
        Email
      </a>
      <button
        type="button"
        className={`bit-btn bit-split-cap${copied ? ' is-done' : ''}`}
        onClick={copy}
        aria-label={copied ? 'Email copied' : `Copy ${email}`}
      >
        <PixelIcon name={copied ? 'check' : 'copy'} size={11} />
      </button>
    </span>
  )
}
