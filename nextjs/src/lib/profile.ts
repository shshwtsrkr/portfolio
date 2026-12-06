import type { IconType } from 'react-icons'
import { FaGithub, FaLinkedin, FaXTwitter, FaMedium, FaYoutube, FaInstagram, FaOrcid } from 'react-icons/fa6'
import { SiGooglescholar, SiSemanticscholar } from 'react-icons/si'
import { MdLink, MdOutlineEmail, MdOutlineLanguage } from 'react-icons/md'
import type { Profile, SocialLink } from '@/types'

export const DEFAULT_NAME = 'Shashwat Sarkar'
export const DEFAULT_ABOUT = `I'm a machine learning researcher and engineer focused on computer vision, deep learning systems, and scalable MLOps infrastructure.`
const DEFAULT_SOCIALS: SocialLink[] = [
  { platform: 'googlescholar', url: 'https://scholar.google.com' },
  { platform: 'github', url: 'https://github.com/shshwtsrkr' },
  { platform: 'linkedin', url: 'https://linkedin.com' },
]

// Human labels for the link row; research profiles first, then code, then social, then contact.
const LABELS: Record<string, [label: string, rank: number, icon: IconType]> = {
  googlescholar: ['Google Scholar', 0, SiGooglescholar], scholar: ['Google Scholar', 0, SiGooglescholar], orcid: ['ORCID', 1, FaOrcid], semanticscholar: ['Semantic Scholar', 1, SiSemanticscholar],
  github: ['GitHub', 2, FaGithub], linkedin: ['LinkedIn', 3, FaLinkedin], x: ['X', 4, FaXTwitter], twitter: ['X', 4, FaXTwitter],
  website: ['Website', 5, MdOutlineLanguage], globe: ['Website', 5, MdOutlineLanguage], medium: ['Medium', 6, FaMedium], youtube: ['YouTube', 6, FaYoutube], instagram: ['Instagram', 7, FaInstagram],
  email: ['Email', 8, MdOutlineEmail], mail: ['Email', 8, MdOutlineEmail],
}
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

export function safeJson<T>(v: unknown, fallback: T): T {
  if (!v) return fallback
  if (typeof v === 'object') return v as T
  try { return JSON.parse(v as string) } catch { return fallback }
}

export interface Social { key: string; href: string; label: string; rank: number; icon: IconType; external: boolean; isMail: boolean }

export function socialsOf(profile: Partial<Profile> | null): Social[] {
  const links = safeJson<SocialLink[]>(profile?.socials, DEFAULT_SOCIALS)
  return (Array.isArray(links) ? links : DEFAULT_SOCIALS)
    .filter(s => s?.url)
    .map(s => {
      const k = key(s.platform || s.icon || '')
      const isMail = k === 'email' || k === 'mail'
      const href = isMail && !/^(https?:|mailto:)/.test(s.url) ? `mailto:${s.url}` : s.url
      const [label, rank, icon] = LABELS[k] ?? [s.platform || 'Link', 9, MdLink]
      return { key: k, href, label, rank, icon, external: href.startsWith('http'), isMail }
    })
    .sort((a, b) => a.rank - b.rank)
}

export const emailOf = (profile: Partial<Profile> | null) => socialsOf(profile).find(s => s.isMail)?.href.replace(/^mailto:/, '') || ''

// "Researcher … | AI & Cloud Engineer" → a middot reads as typeset rather than as a code separator.
export const roleOf = (profile: Partial<Profile> | null) => (profile?.title || 'ML Engineer & Researcher').replace(/\s*\|\s*/g, ' · ')
