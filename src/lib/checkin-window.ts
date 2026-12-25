// Disney Cruise Line online check-in windows, in days before sailing.
//
// One shared source for the client portal, the daily milestone emails and the
// public countdown guide, so they cannot drift apart.
//
// Checked against Disney's Castaway Club page on 12/24/2026:
//   Silver 33, Gold 35, Platinum 38, Pearl 40, first-time guests 30.
// Concierge guests check in 40 days out whatever their Castaway Club level
// (planDisney, Disney's own Q&A site). Always confirm the exact date on the
// booking in the Navigator app or on DisneyCruise.com.

export const CHECKIN_DAYS: Record<string, number> = {
  concierge: 40,
  pearl: 40,
  platinum: 38,
  gold: 35,
  silver: 33,
  'first-time': 30,
}

export const CONCIERGE_CHECKIN_DAYS = 40
export const DEFAULT_CHECKIN_DAYS = 30

/**
 * True when a booking's stateroom category is a Concierge category.
 * Accepts the plain label ("Concierge"), a full Disney name ("Concierge
 * 1-Bedroom Suite with Verandah") or a category code (01A to 03B).
 */
export function isConciergeStateroom(category: string | null | undefined): boolean {
  const c = (category || '').trim().toLowerCase()
  if (!c) return false
  if (c.includes('concierge') || c.includes('suite')) return true
  return /^0?[1-3][a-e]\b/.test(c)
}

/**
 * Days before sailing that online check-in opens for this booking.
 * A Concierge stateroom gets the Concierge window even when the Castaway
 * Club level on file is lower (for example Silver).
 */
export function checkInDays(
  tier: string | null | undefined,
  stateroomCategory?: string | null,
): number {
  const byTier = CHECKIN_DAYS[(tier || '').trim().toLowerCase()] ?? DEFAULT_CHECKIN_DAYS
  return isConciergeStateroom(stateroomCategory) ? Math.max(byTier, CONCIERGE_CHECKIN_DAYS) : byTier
}

/** Short label for logs: what the window was based on. */
export function checkInBasis(
  tier: string | null | undefined,
  stateroomCategory?: string | null,
): string {
  const t = (tier || '').trim() || 'first-time'
  return isConciergeStateroom(stateroomCategory) ? `Concierge stateroom, ${t}` : t
}

/**
 * The exact moment of 12:00 AM Eastern on a calendar day, as a UTC instant.
 * Eastern is UTC-4 in summer and UTC-5 in winter, so try both and keep the
 * one that reads as midnight in New York.
 */
export function easternMidnightUtc(isoDate: string): Date {
  for (const hour of [4, 5]) {
    const candidate = new Date(`${isoDate}T0${hour}:00:00Z`)
    const easternHour = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(candidate)
    if (Number(easternHour) === 0) return candidate
  }
  return new Date(`${isoDate}T05:00:00Z`)
}
