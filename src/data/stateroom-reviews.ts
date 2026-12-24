// Guest stateroom reviews that Grayson has approved for the site.
//
// How a review gets here: a guest submits the form on /tools/staterooms/reviews,
// the review is emailed to Grayson (nothing is posted automatically), and once
// he approves it the review is added to this file by hand.
//
// Rules (same spirit as src/lib/reviews.ts):
//  - Copy the guest's words exactly as submitted. Never write, edit, shorten or
//    "improve" a review, and never add a sample or placeholder.
//  - Approve or decline on whether the review is genuine and appropriate, not
//    on whether it is positive. Do not hold back honest negative reviews.
//  - Show the display name the guest chose, or "Anonymous". Never their email.
//  - Record the date Grayson approved it.

export interface StateroomReview {
  id: string
  /** Ship id from src/data/ships.ts (e.g. "ship-0004"). */
  shipId: string
  roomNumber: string
  category: 'Inside' | 'Oceanview' | 'Verandah' | 'Concierge' | 'Suites'
  rating: 1 | 2 | 3 | 4 | 5
  title: string
  /** The full review, verbatim. */
  body: string
  /** Sail date as submitted (YYYY-MM-DD). */
  sailDate: string
  /** Display name the guest chose, or "Anonymous". */
  reviewerName: string
  /** Date Grayson approved the review (YYYY-MM-DD). */
  approvedOn: string
}

/** Starts empty: no approved guest reviews yet means none are shown. */
export const APPROVED_STATEROOM_REVIEWS: StateroomReview[] = []

export const STATEROOM_REVIEW_CATEGORIES = [
  'Inside',
  'Oceanview',
  'Verandah',
  'Concierge',
  'Suites',
] as const
