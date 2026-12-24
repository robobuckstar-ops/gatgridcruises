import { Star, ArrowUpRight, Quote } from 'lucide-react'
import {
  CUSTOMER_REVIEWS,
  GOOGLE_REVIEWS_URL,
  type CustomerReview,
} from '@/lib/reviews'

// Displays real customer reviews from src/lib/reviews.ts. Both components
// render nothing when there is no review to show, so a page never falls back
// to placeholder text.

function Stars({ rating, size = 'w-4 h-4' }: { rating: number; size?: string }) {
  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`${size} ${
            i < rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-slate-300'
          }`}
        />
      ))}
    </div>
  )
}

interface CardProps {
  review?: CustomerReview
  /** 'dark' sits on the navy sections, 'light' on white and slate ones. */
  variant?: 'light' | 'dark'
  className?: string
}

/** The full review, word for word, with its source and a link to Google. */
export function GoogleReviewCard({
  review = CUSTOMER_REVIEWS[0],
  variant = 'light',
  className = '',
}: CardProps) {
  if (!review) return null
  const dark = variant === 'dark'

  return (
    <figure
      className={`relative rounded-2xl border p-6 md:p-8 ${
        dark
          ? 'bg-white/5 border-[#D4AF37]/30'
          : 'bg-white border-slate-200 shadow-sm'
      } ${className}`}
    >
      <Quote
        aria-hidden="true"
        className={`absolute right-5 top-5 w-9 h-9 ${
          dark ? 'text-[#D4AF37]/20' : 'text-[#1E3A5F]/10'
        }`}
      />
      <Stars rating={review.rating} size="w-5 h-5" />
      <blockquote
        className={`mt-4 text-base md:text-lg leading-relaxed ${
          dark ? 'text-blue-50' : 'text-slate-700'
        }`}
      >
        <p>“{review.text}”</p>
      </blockquote>
      <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div>
          <p className={`font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
            {review.author}
          </p>
          <p className={`text-sm ${dark ? 'text-blue-300' : 'text-slate-500'}`}>
            GatGrid client · Google review, {review.dateLabel}
          </p>
        </div>
        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4 ${
            dark
              ? 'text-[#D4AF37] decoration-[#D4AF37]/40 hover:text-yellow-300'
              : 'text-[#1E3A5F] decoration-[#1E3A5F]/30 hover:text-[#0a1628]'
          }`}
        >
          Read it on Google
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  )
}

interface QuoteProps {
  review?: CustomerReview
  className?: string
}

/** One verbatim line from the review, for tight spots such as above a form. */
export function GoogleReviewQuote({
  review = CUSTOMER_REVIEWS[0],
  className = '',
}: QuoteProps) {
  if (!review) return null

  return (
    <a
      href={GOOGLE_REVIEWS_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex flex-col items-center gap-1.5 text-center sm:flex-row sm:justify-center sm:gap-3 ${className}`}
    >
      <Stars rating={review.rating} />
      <span className="text-sm text-slate-700">
        <span className="font-semibold italic text-slate-900">
          “{review.highlight}”
        </span>{' '}
        <span className="text-slate-500">
          {review.author}, Google review
        </span>
      </span>
      <span className="sr-only">Read the full review on Google</span>
    </a>
  )
}
