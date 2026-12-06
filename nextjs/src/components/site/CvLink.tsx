'use client'

import { warmResume } from '@/lib/resume'

export default function CvLink({ href, className, children, download, onClick, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a href={href} className={className} download={download} target={download ? undefined : '_blank'} rel="noopener noreferrer"
      onPointerEnter={() => warmResume(href)} onFocus={() => warmResume(href)} onClick={onClick} {...rest}>{children}</a>
  )
}
