import { ships } from '@/data/ships'
import { ports } from '@/data/ports'
import { sailings as rawSailings } from '@/data/sailings'
import { lastMinuteSailings as rawLastMinuteSailings } from '@/data/last-minute-sailings'
import { priceSnapshots } from '@/data/price-snapshots'
import { staterooms } from '@/data/staterooms'
import {
  stateroomCategories,
  stateroomComparisonFeatures,
  stateroomDecisionGuide,
} from '@/data/stateroom-categories'
import { hotels } from '@/data/hotels'
import { transfers } from '@/data/transfers'
import { sailTogetherGroups } from '@/data/sail-together-groups'
import { blogPosts } from '@/data/blog-posts'
import { isRenderablePrice } from '@/lib/utils'
import { normalizeStateroomPrices } from '@/lib/stateroom-pricing'
import { getTodayInChicago, addDaysToDateKey } from '@/lib/today'
import { MIN_BOOKING_LEAD_DAYS, PRICES_LAST_UPDATED } from '@/lib/constants'
import type { Ship, Port, Sailing, PriceSnapshot, Stateroom, PreCruiseHotel, TransferOption } from '@/types/database'
import type {
  StateroomCategory,
  StateroomCategoryId,
  StateroomComparisonFeature,
  StateroomDecisionRule,
} from '@/data/stateroom-categories'
import type { SailTogetherGroup } from '@/data/sail-together-groups'
import type { BlogPost } from '@/data/blog-posts'

export interface SailTogetherGroupWithSailing extends SailTogetherGroup {
  sailing: Sailing
}

// Ships
export function getShips(): Ship[] {
  return ships
}

export function getShipBySlug(slug: string): Ship | undefined {
  return ships.find(s => s.slug === slug)
}

export function getShipById(id: string): Ship | undefined {
  return ships.find(s => s.id === id)
}

// Ports
export function getPorts(): Port[] {
  return ports
}

export function getPortBySlug(slug: string): Port | undefined {
  return ports.find(p => p.slug === slug)
}

export function getPortById(id: string): Port | undefined {
  return ports.find(p => p.id === id)
}

// Sailings imported from upstream sources (Apify scrapes, manual entry) can
// contain duplicates — same ship, same date, same departure port appearing
// multiple times. Dedupe at the data layer so duplicates never reach the UI.
function dedupeSailings<T extends { ship_id: string; sail_date: string; departure_port_id: string }>(list: T[]): T[] {
  const seen = new Set<string>()
  const out: T[] = []
  for (const s of list) {
    const key = `${s.ship_id}|${s.sail_date}|${s.departure_port_id}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(s)
  }
  return out
}

const sailings = dedupeSailings(rawSailings).map(normalizeStateroomPrices)
const lastMinuteSailings = dedupeSailings(rawLastMinuteSailings).map(normalizeStateroomPrices)

// Disney Cruise Line ship IDs — only these ships should ever appear on the site
const DISNEY_SHIP_IDS = new Set([
  'ship-0001', // Disney Magic
  'ship-0002', // Disney Wonder
  'ship-0003', // Disney Dream
  'ship-0004', // Disney Fantasy
  'ship-0005', // Disney Wish
  'ship-0006', // Disney Treasure
  'ship-0007', // Disney Destiny
  'ship-0008', // Disney Adventure
  'ship-0009', // Disney Believe (maiden voyage Dec 18, 2027; booking open)
])

function isDisneySailing(s: { ship_id: string }): boolean {
  return DISNEY_SHIP_IDS.has(s.ship_id)
}

// The booking clock lives in `lib/today` so client components can share it
// without pulling the whole sailings catalog into the browser bundle. Re-export
// it here — server code has always imported it from `lib/data`.
export { getTodayInChicago } from '@/lib/today'

/**
 * Can this sailing still be sold?
 *
 * Two ways a row drops out:
 *  - it already departed. Same-day departures still count — Disney sells right
 *    up to the sail date — so only dates strictly before today are cut.
 *  - it has no usable lead price. A null/NaN `current_lowest_price` renders as
 *    "Contact for quote" everywhere downstream, which is not a deal listing.
 *
 * Nothing is deleted from the catalog; expired rows simply stop being returned
 * by the public read helpers.
 */
export function isBookableSailing(
  s: { sail_date: string; current_lowest_price: number },
  today: string = getTodayInChicago(),
): boolean {
  if (typeof s.sail_date !== 'string') return false
  // Drop anything that leaves sooner than the booking lead time. A cruise
  // departing in a few days can't actually be booked, and this also removes
  // already-departed sailings (their date is < the cutoff too).
  const cutoff = addDaysToDateKey(today, MIN_BOOKING_LEAD_DAYS)
  if (s.sail_date.slice(0, 10) < cutoff) return false
  return isRenderablePrice(s.current_lowest_price) && s.current_lowest_price > 0
}

/**
 * When the fares on show were last checked, formatted for display, so the
 * "fares last verified" line always reflects the real data dates instead of a
 * hardcoded string.
 *
 * Normally that is one date: the freshest `updated_at` in the catalog. A
 * partial refresh can leave some still-bookable rows on an older snapshot, and
 * then this returns the honest range ("between <oldest> and <newest>") rather
 * than implying every fare was checked on the newest date. Falls back to the
 * PRICES_LAST_UPDATED constant if the data carries no usable timestamp.
 */
export function getCatalogLastUpdated(): string {
  const today = getTodayInChicago()
  let newest = ''
  let oldestOnShow = ''
  for (const s of rawSailings) {
    const u = typeof s.updated_at === 'string' ? s.updated_at : ''
    if (!u) continue
    if (u > newest) newest = u
    // Only rows a visitor can still see count toward the oldest date.
    if (isBookableSailing(s, today) && (!oldestOnShow || u < oldestOnShow)) oldestOnShow = u
  }

  const format = (iso: string): string => {
    const d = iso ? new Date(iso) : null
    if (!d || Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'America/Chicago',
    })
  }

  const newestLabel = format(newest)
  if (!newestLabel) return PRICES_LAST_UPDATED
  const oldestLabel = format(oldestOnShow)
  if (oldestLabel && oldestLabel !== newestLabel) return `between ${oldestLabel} and ${newestLabel}`
  return newestLabel
}

// Sailings
export function getSailings(): Sailing[] {
  const today = getTodayInChicago()
  return sailings
    .filter(isDisneySailing)
    .filter(s => isBookableSailing(s, today))
    .map(s => ({
      ...s,
      ship: getShipById(s.ship_id),
      departure_port: getPortById(s.departure_port_id),
    }))
}

export function getSailingById(id: string): Sailing | undefined {
  const s = sailings.find(s => s.id === id)
  if (!s || !isDisneySailing(s)) return undefined
  // A departed or unpriced sailing has no bookable detail page either — the
  // caller turns this into a 404 rather than showing a dead "Book now".
  if (!isBookableSailing(s)) return undefined
  return {
    ...s,
    ship: getShipById(s.ship_id),
    departure_port: getPortById(s.departure_port_id),
    price_snapshots: getSnapshotsForSailing(s.id),
  }
}

export function getFeaturedSailings(): Sailing[] {
  return getSailings().filter(s => s.is_featured).slice(0, 12)
}

export interface FeaturedDealResult {
  sailing: Sailing
  historicalAvgPrice: number | null
  savingsAmount: number | null
  savingsPct: number | null
}

export function getFeaturedDeal(): FeaturedDealResult | null {
  const allSailings = getSailings()
  if (allSailings.length === 0) return null

  const sorted = [...allSailings].sort((a, b) => (b.sailing_score ?? 0) - (a.sailing_score ?? 0))
  const best = sorted[0]

  const snapshots = getSnapshotsForSailing(best.id)
  let historicalAvgPrice: number | null = null
  let savingsAmount: number | null = null
  let savingsPct: number | null = null

  if (snapshots.length >= 2) {
    const avg = snapshots.reduce((sum, s) => sum + s.lowest_price, 0) / snapshots.length
    if (avg > best.current_lowest_price * 1.05) {
      historicalAvgPrice = Math.round(avg)
      savingsAmount = Math.round(avg - best.current_lowest_price)
      savingsPct = Math.round(((avg - best.current_lowest_price) / avg) * 100)
    }
  }

  return {
    sailing: { ...best, price_snapshots: snapshots },
    historicalAvgPrice,
    savingsAmount,
    savingsPct,
  }
}

export function getBiggestPriceDrops(): Sailing[] {
  const allSailings = getSailings()
  return allSailings
    .map(s => {
      const snapshots = getSnapshotsForSailing(s.id)
      if (snapshots.length < 2) return { ...s, drop: 0 }
      const avg = snapshots.reduce((sum, sn) => sum + sn.lowest_price, 0) / snapshots.length
      const drop = ((avg - s.current_lowest_price) / avg) * 100
      return { ...s, drop }
    })
    .filter(s => s.drop > 0)
    .sort((a, b) => b.drop - a.drop)
    .slice(0, 6)
}

export function getLastMinuteDeals(): Sailing[] {
  const today = getTodayInChicago()
  const ninetyDaysOut = new Date(`${today}T00:00:00Z`)
  ninetyDaysOut.setUTCDate(ninetyDaysOut.getUTCDate() + 90)
  const cutoff = ninetyDaysOut.toISOString().slice(0, 10)

  // Combine last-minute sailings with regular sailings, filtering to Disney only.
  // Dedupe across the union — a sailing could appear in both arrays.
  const allSailings = dedupeSailings([
    ...lastMinuteSailings,
    ...sailings
  ]).filter(isDisneySailing)

  // Filter for sailings departing within 90 days. `isBookableSailing` handles
  // the lower bound (nothing already departed, nothing unpriced); this only
  // adds the upper bound. Plain string compare — both sides are YYYY-MM-DD.
  const dealsWithin90 = allSailings.filter(
    s => isBookableSailing(s, today) && s.sail_date.slice(0, 10) <= cutoff
  )

  // Join ship and port data
  const enrichedDeals = dealsWithin90.map(s => ({
    ...s,
    ship: getShipById(s.ship_id),
    departure_port: getPortById(s.departure_port_id),
  }))

  // Sort by departure date (soonest first)
  return enrichedDeals.sort((a, b) => a.sail_date.localeCompare(b.sail_date))
}

// Price Snapshots
export function getSnapshotsForSailing(sailingId: string): PriceSnapshot[] {
  return priceSnapshots
    .filter(p => p.sailing_id === sailingId)
    .sort((a, b) => a.snapshot_date.localeCompare(b.snapshot_date))
}

// Staterooms
export function getStaterooms(): Stateroom[] {
  return staterooms
}

export function getStateroomsForShip(shipId: string): Stateroom[] {
  return staterooms.filter(s => s.ship_id === shipId)
}

// Stateroom Categories (Inside / Oceanview / Verandah / Concierge — category-level profiles)
export function getStateroomCategories(): StateroomCategory[] {
  return stateroomCategories
}

export function getStateroomCategoryById(id: StateroomCategoryId): StateroomCategory | undefined {
  return stateroomCategories.find(c => c.id === id)
}

export function getStateroomComparisonFeatures(): StateroomComparisonFeature[] {
  return stateroomComparisonFeatures
}

export function getStateroomDecisionGuide(): StateroomDecisionRule[] {
  return stateroomDecisionGuide
}

// Hotels
export function getHotelsForPort(portId: string): PreCruiseHotel[] {
  return hotels.filter(h => h.port_id === portId)
}

// Transfers
export function getTransfersForPort(portId: string): TransferOption[] {
  return transfers.filter(t => t.port_id === portId)
}

// Sail Together Community Groups
export function getSailTogetherGroups(): SailTogetherGroupWithSailing[] {
  return sailTogetherGroups
    .map(group => {
      const sailing = getSailingById(group.sailing_id)
      if (!sailing) return null
      return {
        ...group,
        sailing,
      }
    })
    .filter((g): g is SailTogetherGroupWithSailing => g !== null)
    .sort((a, b) => a.sailing.sail_date.localeCompare(b.sailing.sail_date))
}

export function getSailTogetherGroupBySailingId(sailingId: string): SailTogetherGroupWithSailing | undefined {
  const group = sailTogetherGroups.find(g => g.sailing_id === sailingId)
  if (!group) return undefined
  const sailing = getSailingById(sailingId)
  if (!sailing) return undefined
  return {
    ...group,
    sailing,
  }
}

export function getSailTogetherGroupsByShip(shipId: string): SailTogetherGroupWithSailing[] {
  return getSailTogetherGroups().filter(g => g.sailing.ship_id === shipId)
}

export function getSailTogetherGroupsByMonth(month: number, year: number): SailTogetherGroupWithSailing[] {
  return getSailTogetherGroups().filter(g => {
    const sailDate = new Date(g.sailing.sail_date)
    return sailDate.getMonth() === month && sailDate.getFullYear() === year
  })
}

// Blog Posts
export function getBlogPosts(): BlogPost[] {
  return blogPosts.sort((a, b) => new Date(b.published_date).getTime() - new Date(a.published_date).getTime())
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find(post => post.slug === slug)
}

export function getRelatedPosts(postId: string, category: string, limit: number = 3): BlogPost[] {
  return blogPosts
    .filter(post => post.id !== postId && post.category === category)
    .sort((a, b) => new Date(b.published_date).getTime() - new Date(a.published_date).getTime())
    .slice(0, limit)
}

export function getBlogPostsByCategory(category: string): BlogPost[] {
  return blogPosts
    .filter(post => post.category === category)
    .sort((a, b) => new Date(b.published_date).getTime() - new Date(a.published_date).getTime())
}

export function getFeaturedBlogPost(): BlogPost | undefined {
  return getBlogPosts()[0]
}
