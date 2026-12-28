'use client'

import { warmResume } from '@/lib/resume'

export default function CvLink({ href, className, children, onClick, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer"
      onPointerEnter={() => warmResume(href)} onFocus={() => warmResume(href)} onClick={onClick} {...rest}>{children}</a>
  )
}
