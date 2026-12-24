import { Metadata } from 'next'
import { getSailings, getSnapshotsForSailing, getCatalogLastUpdated } from '@/lib/data'
import { getShips, getPorts } from '@/lib/data'
import { hasRealPriceHistory } from '@/lib/deal-score'
import { DealGrid } from './deal-grid'

// Sailing lists are filtered against "today" in America/Chicago, so this page
// has to render per request — prerendering would freeze the expiry cutoff at
// build time and keep departed sailings on the page until the next deploy.
export const dynamic = 'force-dynamic'


export const metadata: Metadata = {
  alternates: { canonical: '/deals' },
  // `absolute` opts out of the root layout's "%s | Disney Cruise Deal Finder"
  // template, which pushed this to 81 characters in search results.
  title: { absolute: 'Disney Cruise Deals — Filter by Ship, Duration & Score' },
  description:
    'Every Disney cruise sailing we track, scored by value. Filter by ship, departure port, duration, and guest count, then get free exact pricing for your group.',
  openGraph: {
    title: 'Disney Cruise Deals — Filter by Ship, Duration & Score',
    description:
      'Filter Disney cruise deals by ship, duration, port, and guest count. Deal Score ranks every sailing by value.',
    url: 'https://gatgridcruises.com/deals',
    images: [{ url: 'https://gatgridcruises.com/og-image.png', width: 1200, height: 630, alt: 'GatGridCruises' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Disney Cruise Deals — Filter by Ship, Duration & Score',
    description: 'Filter Disney cruise deals by ship, duration, port, and guest count. Deal Score ranks every sailing by value.',
    images: ['https://gatgridcruises.com/og-image.png'],
  },
}

export default function DealsPage() {
  const sailings = getSailings()
  const ships = getShips()
  const ports = getPorts()

  // Pre-calculate percent below average for each sailing
  const sailingsWithDrops = sailings.map(s => {
    const snapshots = getSnapshotsForSailing(s.id)
    const avg =
      snapshots.length > 0
        ? snapshots.reduce((sum, sn) => sum + sn.lowest_price, 0) / snapshots.length
        : s.current_lowest_price
    // A "price drop" needs real price history to compare against
    const percentBelow =
      hasRealPriceHistory(snapshots) && avg > 0
        ? Math.round(((avg - s.current_lowest_price) / avg) * 100)
        : 0
    return { ...s, price_snapshots: snapshots, percentBelow: Math.max(0, percentBelow) }
  })

  return (
    <DealGrid
      sailings={sailingsWithDrops}
      ships={ships}
      ports={ports}
      lastUpdated={getCatalogLastUpdated()}
    />
  )
}
