// Real customer reviews only.
//
// Every entry in this file must be copied word for word from a public review
// the customer posted themselves, with the source and date recorded. Never
// write, edit, paraphrase or "improve" a review here, and never add a
// placeholder: invented or altered testimonials are prohibited by the FTC's
// rule on fake reviews (16 CFR Part 465). No review yet means no review shown.
//
// Names are shown as first name + last initial. Do not add customers' photos
// without their written OK.

export interface CustomerReview {
  id: string
  source: 'google'
  /** First name + last initial of the reviewer, as posted publicly. */
  author: string
  rating: 1 | 2 | 3 | 4 | 5
  /** Date the review was posted (YYYY-MM-DD). */
  date: string
  /** Human-readable month and year for display. */
  dateLabel: string
  /** The full review, verbatim. */
  text: string
  /** A short verbatim excerpt for compact placements. */
  highlight: string
}

/** GatGrid Cruises' Google Business Profile, where every review can be read. */
export const GOOGLE_REVIEWS_URL = 'https://g.page/r/CeuzUwtn2BUsEBM'

/** Direct link for a client to leave a Google review. */
export const GOOGLE_WRITE_REVIEW_URL = 'https://g.page/r/CeuzUwtn2BUsEBM/review'

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'google-2026-12-23-hanna-m',
    source: 'google',
    author: 'Hanna M.',
    rating: 5,
    date: '2026-12-23',
    dateLabel: 'December 2026',
    text:
      'HIGHLY RECOMMENDED! We travel a lot as a family and have always done all the travel planning on our own. On our recent DCL cruise, we decided to use a travel agent; we didn’t regret it at all. It’s our first time sailing concierge and we put our trust and faith in him. Grayson is nothing but SUPER HELPFUL! He took care of all booking aspects and was there every step of the way. It’s like having a friend as an agent. We are very pleased that we chose him to handle our future sailings!',
    highlight: 'It’s like having a friend as an agent.',
  },
]
