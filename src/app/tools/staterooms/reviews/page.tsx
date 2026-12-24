'use client'

import { useMemo, useState } from 'react'
import { CheckCircle, Loader2, MessageSquare, Star } from 'lucide-react'
import { ships as DCL_SHIPS } from '@/data/ships'
import {
  APPROVED_STATEROOM_REVIEWS,
  STATEROOM_REVIEW_CATEGORIES,
} from '@/data/stateroom-reviews'

// Reviews shown here must come from real guests and be approved by Grayson
// first (see src/data/stateroom-reviews.ts). The form below does not post
// anything to the page: it sends the review to Grayson through /api/reviews
// and thanks the guest. The list starts empty until real reviews are approved.

const SHIPS = DCL_SHIPS.map(s => ({ id: s.id, name: s.name }))

const CATEGORIES = STATEROOM_REVIEW_CATEGORIES

interface FormData {
  shipId: string
  roomNumber: string
  category: string
  rating: number
  title: string
  body: string
  sailDate: string
  reviewerName: string
  email: string
  _honeypot: string
}

const EMPTY_FORM: FormData = {
  shipId: '',
  roomNumber: '',
  category: '',
  rating: 0,
  title: '',
  body: '',
  sailDate: '',
  reviewerName: '',
  email: '',
  _honeypot: '',
}

const fieldClass =
  'w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]'
const labelClass = 'block text-sm font-medium text-slate-900 mb-2'

/** "December 2026" from a YYYY-MM-DD sail date, without a time-zone shift. */
function sailedLabel(sailDate: string): string {
  const d = new Date(`${sailDate.slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export default function ReviewsPage() {
  const [showForm, setShowForm] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [filterShip, setFilterShip] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM)

  const reviews = useMemo(
    () =>
      APPROVED_STATEROOM_REVIEWS.map(r => ({
        ...r,
        shipName: SHIPS.find(s => s.id === r.shipId)?.name ?? '',
      })).sort((a, b) => b.sailDate.localeCompare(a.sailDate)),
    [],
  )

  const filteredReviews = useMemo(
    () =>
      reviews.filter(
        r =>
          (!filterShip || r.shipId === filterShip) &&
          (!filterCategory || r.category === filterCategory),
      ),
    [reviews, filterShip, filterCategory],
  )

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'loading') return
    if (formData.rating < 1) {
      setStatus('error')
      setErrorMsg('Please choose a star rating.')
      return
    }

    setStatus('loading')
    setErrorMsg('')
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.status === 429) {
        setStatus('error')
        setErrorMsg('That is a lot of reviews in a short time. Please try again in an hour.')
        return
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setStatus('success')
      setShowForm(false)
      setFormData(EMPTY_FORM)
    } catch {
      setStatus('error')
      setErrorMsg(
        'Something went wrong and your review was not sent. Please try again, or email it to bookings@gatgridcruises.com.',
      )
    }
  }

  const openForm = () => {
    setStatus('idle')
    setErrorMsg('')
    setShowForm(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Stateroom Reviews</h1>
          <p className="text-slate-600 mb-8">
            Real experiences from real cruisers. Every review is read before it is posted.
          </p>

          <button
            type="button"
            onClick={() => (showForm ? setShowForm(false) : openForm())}
            className="bg-[#1E3A5F] hover:bg-[#162d4a] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {showForm ? 'Cancel' : status === 'success' ? 'Write Another Review' : 'Write a Review'}
          </button>
        </div>

        {/* Thank-you note: the review went to Grayson, not onto the page. */}
        {status === 'success' && !showForm && (
          <div
            role="status"
            className="bg-emerald-50 rounded-lg border border-emerald-200 p-8 mb-12 flex gap-4"
          >
            <CheckCircle className="h-8 w-8 text-emerald-600 flex-shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Thank you. Your review is in.
              </h2>
              <p className="text-slate-700 leading-relaxed">
                We read every review before it goes on this page, so you won&apos;t see it here
                right away. Reviews are posted as written, and your email is never shown.
              </p>
            </div>
          </div>
        )}

        {/* Review Form */}
        {showForm && (
          <div className="bg-[#1E3A5F]/10 rounded-lg border border-blue-200 p-8 mb-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Share Your Experience</h2>
            <form onSubmit={handleSubmit} className="space-y-6" aria-label="Stateroom review form">
              {/* Honeypot: bots fill it, real visitors never see it. */}
              <div className="gg-trap" aria-hidden="true">
                <label htmlFor="review-website">Website (leave blank)</label>
                <input
                  id="review-website"
                  type="text"
                  name="_honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData._honeypot}
                  onChange={handleFormChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="review-ship" className={labelClass}>
                    Ship
                  </label>
                  <select
                    id="review-ship"
                    name="shipId"
                    value={formData.shipId}
                    onChange={handleFormChange}
                    required
                    className={fieldClass}
                  >
                    <option value="">Select a ship</option>
                    {SHIPS.map(ship => (
                      <option key={ship.id} value={ship.id}>
                        {ship.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="review-room" className={labelClass}>
                    Room Number
                  </label>
                  <input
                    id="review-room"
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleFormChange}
                    placeholder="e.g., 7104"
                    required
                    maxLength={20}
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="review-category" className={labelClass}>
                    Category
                  </label>
                  <select
                    id="review-category"
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    required
                    className={fieldClass}
                  >
                    <option value="">Select a category</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span id="review-rating-label" className={labelClass}>
                    Rating
                  </span>
                  <div className="flex gap-2" role="group" aria-labelledby="review-rating-label">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        aria-pressed={formData.rating === star}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, rating: star }))
                          if (status === 'error') {
                            setStatus('idle')
                            setErrorMsg('')
                          }
                        }}
                        className={`text-2xl transition-colors ${
                          formData.rating >= star
                            ? 'text-amber-500'
                            : 'text-gray-300 hover:text-gray-400'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="review-title" className={labelClass}>
                    Review Title
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleFormChange}
                    placeholder="Brief summary of your experience"
                    required
                    maxLength={200}
                    className={fieldClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="review-body" className={labelClass}>
                    Review
                  </label>
                  <textarea
                    id="review-body"
                    name="body"
                    value={formData.body}
                    onChange={handleFormChange}
                    placeholder="Share details about the stateroom, location, view, noise level, amenities, etc."
                    required
                    rows={5}
                    maxLength={4000}
                    className={`${fieldClass} resize-none`}
                  />
                </div>

                <div>
                  <label htmlFor="review-sail-date" className={labelClass}>
                    Sail Date
                  </label>
                  <input
                    id="review-sail-date"
                    type="date"
                    name="sailDate"
                    value={formData.sailDate}
                    onChange={handleFormChange}
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="review-name" className={labelClass}>
                    Your Name (optional)
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    name="reviewerName"
                    value={formData.reviewerName}
                    onChange={handleFormChange}
                    placeholder="Display name"
                    maxLength={100}
                    className={fieldClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="review-email" className={labelClass}>
                    Email (optional, never shown)
                  </label>
                  <input
                    id="review-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="Only used if we have a question about your review"
                    maxLength={200}
                    autoComplete="email"
                    className={fieldClass}
                  />
                </div>
              </div>

              <p className="text-sm text-slate-600">
                We read every review before it is posted. By submitting, you agree that we may
                post your review on this site as written, with the display name you gave or as
                Anonymous.
              </p>

              {status === 'error' && errorMsg && (
                <p role="alert" className="text-sm font-medium text-red-700">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] disabled:opacity-70 text-white font-semibold py-3 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                {status === 'loading' && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                {status === 'loading' ? 'Sending…' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        {/* Filters: only useful once there are reviews to filter. */}
        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div>
              <label htmlFor="review-filter-ship" className={labelClass}>
                Filter by Ship
              </label>
              <select
                id="review-filter-ship"
                value={filterShip}
                onChange={e => setFilterShip(e.target.value)}
                className={fieldClass}
              >
                <option value="">All Ships</option>
                {SHIPS.map(ship => (
                  <option key={ship.id} value={ship.id}>
                    {ship.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="review-filter-category" className={labelClass}>
                Filter by Category
              </label>
              <select
                id="review-filter-category"
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className={fieldClass}
              >
                <option value="">All Categories</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-6">
          {filteredReviews.length === 0 ? (
            <div className="bg-slate-50 rounded-lg border border-slate-200 p-12 text-center">
              <MessageSquare
                className="h-16 w-16 text-slate-400 mx-auto mb-6 opacity-30"
                aria-hidden="true"
              />
              <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                {reviews.length === 0 ? 'No reviews yet' : 'No reviews match those filters'}
              </h2>
              <p className="text-slate-600">
                {reviews.length === 0
                  ? 'Sailed with Disney? Be the first to share how your stateroom was: the view, the noise, the location.'
                  : 'Try a different ship or category.'}
              </p>
            </div>
          ) : (
            filteredReviews.map(review => (
              <div
                key={review.id}
                className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-[#1E3A5F]">{review.shipName}</span>
                      {review.roomNumber && (
                        <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                          Room {review.roomNumber}
                        </span>
                      )}
                      <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                        {review.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-1">{review.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                      <span>By {review.reviewerName}</span>
                      {sailedLabel(review.sailDate) && (
                        <span>Sailed {sailedLabel(review.sailDate)}</span>
                      )}
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1"
                    role="img"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        className={`h-5 w-5 ${
                          star <= review.rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-slate-700 leading-relaxed whitespace-pre-line">{review.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
