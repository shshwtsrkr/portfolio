'use client'

import { warmResume } from '@/lib/resume'

/* Direct CV download link: warms the PDF on hover/focus and triggers a clean download
   without flashing an empty browser tab (server sets Content-Disposition: attachment). */
export default function CvLink({
  href,
  className,
  children,
  onClick,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a
      href={href}
      download
      className={className}
      onPointerEnter={() => warmResume(href)}
      onFocus={() => warmResume(href)}
      onClick={onClick}
      {...rest}
    >
      {children}
    </a>
  )
}
