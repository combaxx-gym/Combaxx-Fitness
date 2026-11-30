import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/pageSeo'

export const metadata: Metadata = pageMetadata({
  title: 'Contact | Combaxx Fitness',
  description:
    'Contact Combaxx Fitness for commercial gym equipment quotes, facility planning, and B2B support.',
  path: '/contact',
})

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
