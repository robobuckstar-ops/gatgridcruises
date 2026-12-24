import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Disney Cruise Stateroom Reviews',
  description: 'Share a review of your Disney cruise stateroom: the view, the noise, the location. Every review is read before it is posted.',
  alternates: { canonical: '/tools/staterooms/reviews' },
  openGraph: {
    title: 'Disney Cruise Stateroom Reviews',
    description: 'Share a review of your Disney cruise stateroom. Every review is read before it is posted.',
    url: 'https://gatgridcruises.com/tools/staterooms/reviews',
    images: [{ url: 'https://gatgridcruises.com/og-image.png', width: 1200, height: 630, alt: 'GatGridCruises' }],
  },
}

export default function StateroomReviewsLayout({ children }: { children: React.ReactNode }) {
  return children
}
