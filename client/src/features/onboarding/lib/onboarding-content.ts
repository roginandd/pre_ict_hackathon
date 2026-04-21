import type { LucideIcon } from 'lucide-react'
import { Edit3, FileUp } from 'lucide-react'

import { APP_ROUTES } from '@/lib/constants'

export const footerLinks = [
  'Privacy Policy',
  'Terms of Service',
  'Contact Support',
] as const

export interface OnboardingOption {
  accentBar: string
  cta: string
  description: string
  icon: LucideIcon
  tint: string
  title: string
  to: string
}

export const onboardingOptions: OnboardingOption[] = [
  {
    accentBar: 'w-1/3 bg-primary/25',
    cta: 'Let AI parse your details',
    description: 'Quickest - PDF/Docx',
    icon: FileUp,
    tint: 'bg-primary/7 text-primary',
    title: 'Upload Resume',
    to: `${APP_ROUTES.onboard}?method=upload`,
  },
  {
    accentBar: 'w-full bg-primary/18',
    cta: 'Build from the ground up',
    description: 'Most Accurate - Step-by-step',
    icon: Edit3,
    tint: 'bg-secondary text-primary',
    title: 'Enter Manually',
    to: `${APP_ROUTES.onboard}?method=manual`,
  },
] as const
