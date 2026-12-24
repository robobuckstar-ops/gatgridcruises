'use client'

import { useState } from 'react'
import { useHydrated } from '@/lib/use-hydrated'
import { Shield, Star, Phone, Gift, BadgeCheck, Building2 } from 'lucide-react'
import Link from 'next/link'
import { getOBC, formatUSD, OBC_EXAMPLE_FARES } from '@/lib/obc'
import { trackLeadUnlessFlagged } from '@/lib/analytics'
import { readUtmCookies } from '@/components/ui/referral-tracker'
import { OBCDisclaimer } from '@/components/ui/obc-disclaimer'
import { GraysonFamilyPhoto } from '@/components/ui/grayson-family-photo'
import { SmsConsentCheckbox } from '@/components/ui/sms-consent-checkbox'
import { HowWeWork } from '@/components/ui/how-we-work'
import { GoogleReviewCard, GoogleReviewQuote } from '@/components/ui/google-review'
import { BUSINESS_PHONE_DISPLAY, BUSINESS_PHONE_TEL } from '@/lib/constants'
import { ships as DCL_SHIPS } from '@/data/ships'

export default function BookPage() {
  const hydrated = useHydrated()
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [formError, setFormError] = useState('')
  // Kept out of `form` so the string-keyed handleChange stays string-only.
  const [smsConsent, setSmsConsent] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    startMonth: '',
    startYear: '',
    endMonth: '',
    endYear: '',
    adults: '2',
    children: '0',
    ship: 'any',
    stateroom: 'no-preference',
    cruiseLength: [] as string[],
    destination: 'any',
    budget: 'flexible',
    notes: '',
    referral: '',
  })

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 3 }, (_, i) => currentYear + i)
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleCheckbox = (value: string) => {
    setForm(prev => ({
      ...prev,
      cruiseLength: prev.cruiseLength.includes(value)
        ? prev.cruiseLength.filter(v => v !== value)
        : [...prev.cruiseLength, value],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!form.fullName.trim()) { setFormError('Please enter your full name.'); return }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!form.email || !emailRegex.test(form.email)) { setFormError('Please enter a valid email address.'); return }

    const dateRange =
      form.startMonth || form.startYear || form.endMonth || form.endYear
        ? `${form.startMonth || '?'} ${form.startYear || '?'} – ${form.endMonth || '?'} ${form.endYear || '?'}`
        : 'Flexible'
    const notesParts = [
      `Travel window: ${dateRange}`,
      `Party: ${form.adults} adults, ${form.children} children`,
      `Preferred ship: ${form.ship}`,
      `Stateroom preference: ${form.stateroom}`,
      `Destination: ${form.destination}`,
      `Cruise length: ${form.cruiseLength.length ? form.cruiseLength.join(', ') : 'no preference'}`,
      `Budget per person: ${form.budget}`,
      form.referral ? `How they heard: ${form.referral}` : '',
      form.notes ? `\nNotes from guest:\n${form.notes}` : '',
    ].filter(Boolean)

    setSubmitting(true)
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.fullName,
          email: form.email,
          phone: form.phone,
          _honeypot: honeypot,
          sms_consent: smsConsent,
          ...readUtmCookies(),
          guests: `${form.adults}A/${form.children}C`,
          notes: notesParts.join('\n'),
          preferences: {
            ship: form.ship,
            destination: form.destination,
            startMonth: form.startMonth,
            startYear: form.startYear,
            endMonth: form.endMonth,
            endYear: form.endYear,
          },
        }),
      })
      if (!res.ok) {
        setSubmitting(false)
        setFormError('Something went wrong. Please try again or email bookings@gatgridcruises.com.')
        return
      }
      await trackLeadUnlessFlagged(res, 'book')
      setSubmitting(false)
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setSubmitting(false)
      setFormError('Something went wrong. Please try again or email bookings@gatgridcruises.com.')
    }
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-slate-50 py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
          <div className="bg-white rounded-2xl shadow-lg p-10 border border-slate-200">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Star className="w-8 h-8 text-emerald-600" />
            </div>
            <h1 className="font-fraunces text-3xl font-bold text-slate-900 mb-4">
              You&rsquo;re All Set!
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              Thanks! A Disney cruise advisor will get back to you within 1 business day with personalized options.
            </p>
            <p className="text-sm text-slate-500">
              Keep an eye on your inbox — we&rsquo;ll send you a summary of your request along with our best cruise recommendations.
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-slate-50 py-12 md:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="font-fraunces text-3xl md:text-5xl font-bold text-slate-900 mb-3">
            Get Your Free Disney Cruise Quote
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Tell us about your dream cruise and an independent Disney cruise advisor will send you personalized pricing and options within 1 business day.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Prefer to talk? Call{' '}
            <a href={BUSINESS_PHONE_TEL} className="font-bold text-[#1E3A5F] underline">{BUSINESS_PHONE_DISPLAY}</a>
          </p>
        </div>

        {/* One line from a real client review — the full text is further down */}
        <GoogleReviewQuote className="mb-6" />

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-[#1E3A5F] px-8 py-6">
            <h2 className="text-white font-fraunces text-xl font-bold">Your Cruise Preferences</h2>
            <p className="text-blue-200 text-sm mt-1">The more detail you share, the better we can personalize your quote</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            <div style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0 }} aria-hidden="true">
              <input type="text" name="website" value={honeypot} onChange={e => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
            </div>
            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">{formError}</div>
            )}

            {/* Contact Info */}
            <div>
              <h3 className="font-fraunces text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Jane Smith"
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="jane@example.com"
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Phone Number <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="(555) 555-5555"
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm"
                  />
                </div>
              </div>
              <div className="mt-4">
                <SmsConsentCheckbox id="book-sms-consent" checked={smsConsent} onChange={setSmsConsent} />
              </div>
            </div>

            {/* Travel Dates */}
            <div>
              <h3 className="font-fraunces text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">Preferred Travel Dates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p id="earliest-departure-label" className="block text-sm font-semibold text-slate-700 mb-1.5">Earliest Departure</p>
                  <div className="flex gap-2" role="group" aria-labelledby="earliest-departure-label">
                    <select
                      name="startMonth"
                      value={form.startMonth}
                      onChange={handleChange}
                      aria-label="Earliest departure month"
                      className="flex-1 px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                    >
                      <option value="">Month</option>
                      {months.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select
                      name="startYear"
                      value={form.startYear}
                      onChange={handleChange}
                      aria-label="Earliest departure year"
                      className="w-24 px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                    >
                      <option value="">Year</option>
                      {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <p id="latest-departure-label" className="block text-sm font-semibold text-slate-700 mb-1.5">Latest Departure</p>
                  <div className="flex gap-2" role="group" aria-labelledby="latest-departure-label">
                    <select
                      name="endMonth"
                      value={form.endMonth}
                      onChange={handleChange}
                      aria-label="Latest departure month"
                      className="flex-1 px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                    >
                      <option value="">Month</option>
                      {months.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select
                      name="endYear"
                      value={form.endYear}
                      onChange={handleChange}
                      aria-label="Latest departure year"
                      className="w-24 px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                    >
                      <option value="">Year</option>
                      {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Party Size */}
            <div>
              <h3 className="font-fraunces text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">Party Size</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="adults" className="block text-sm font-semibold text-slate-700 mb-1.5">Number of Adults</label>
                  <select
                    id="adults"
                    name="adults"
                    value={form.adults}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                  >
                    {Array.from({ length: 8 }, (_, i) => i + 1).map(n => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Adult' : 'Adults'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="children" className="block text-sm font-semibold text-slate-700 mb-1.5">Number of Children</label>
                  <select
                    id="children"
                    name="children"
                    value={form.children}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                  >
                    {Array.from({ length: 9 }, (_, i) => i).map(n => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Child' : 'Children'}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Cruise Preferences */}
            <div>
              <h3 className="font-fraunces text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">Cruise Preferences</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ship" className="block text-sm font-semibold text-slate-700 mb-1.5">Preferred Ship</label>
                  <select
                    id="ship"
                    name="ship"
                    value={form.ship}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                  >
                    <option value="any">Any Ship</option>
                    {/* Ships in service, plus any ship flagged booking_open (on sale before its
                        maiden voyage, e.g. Disney Believe from October 2026). A ship that is only
                        announced, with nothing on sale, must not appear as an option here. */}
                    {DCL_SHIPS.filter(s => s.year_launched <= new Date().getFullYear() || s.booking_open).map(s => (
                      <option key={s.id} value={s.slug.replace('disney-', '')}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="stateroom" className="block text-sm font-semibold text-slate-700 mb-1.5">Preferred Stateroom</label>
                  <select
                    id="stateroom"
                    name="stateroom"
                    value={form.stateroom}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                  >
                    <option value="no-preference">No Preference</option>
                    <option value="inside">Inside</option>
                    <option value="oceanview">Oceanview</option>
                    <option value="verandah">Verandah</option>
                    <option value="concierge">Concierge</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="destination" className="block text-sm font-semibold text-slate-700 mb-1.5">Preferred Destination</label>
                  <select
                    id="destination"
                    name="destination"
                    value={form.destination}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                  >
                    <option value="any">Any Destination</option>
                    <option value="bahamas">Bahamas</option>
                    <option value="caribbean-east">Caribbean East</option>
                    <option value="caribbean-west">Caribbean West</option>
                    <option value="alaska">Alaska</option>
                    <option value="europe">Europe</option>
                    <option value="hawaii">Hawaii</option>
                    <option value="mexico">Mexico</option>
                    <option value="transatlantic">Transatlantic</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="budget" className="block text-sm font-semibold text-slate-700 mb-1.5">Budget Per Person</label>
                  <select
                    id="budget"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                  >
                    <option value="flexible">Flexible</option>
                    <option value="under-1000">Under $1,000</option>
                    <option value="1000-2000">$1,000 – $2,000</option>
                    <option value="2000-3000">$2,000 – $3,000</option>
                    <option value="3000-plus">$3,000+</option>
                  </select>
                </div>
              </div>

              {/* Cruise Length */}
              <div className="mt-4">
                <p id="cruise-length-label" className="block text-sm font-semibold text-slate-700 mb-2">Cruise Length Preference</p>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cruise-length-label">
                  {[
                    { value: '3-4', label: '3–4 Nights' },
                    { value: '5', label: '5 Nights' },
                    { value: '7', label: '7 Nights' },
                    { value: '10plus', label: '10+ Nights' },
                    { value: 'flexible', label: 'Flexible' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleCheckbox(opt.value)}
                      aria-pressed={form.cruiseLength.includes(opt.value)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-colors ${
                        form.cruiseLength.includes(opt.value)
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-[#1E3A5F]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Notes + Referral */}
            <div>
              <h3 className="font-fraunces text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">Additional Details</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="notes" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Special Requests / Notes <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Anniversaries, accessibility needs, celebrating a birthday, specific ships you've already sailed..."
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 text-sm resize-none"
                  />
                </div>
                <div>
                  <label htmlFor="referral" className="block text-sm font-semibold text-slate-700 mb-1.5">How did you hear about us?</label>
                  <select
                    id="referral"
                    name="referral"
                    value={form.referral}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm"
                  >
                    <option value="">Select one</option>
                    <option value="google">Google</option>
                    <option value="social">Social Media</option>
                    <option value="friend">Friend / Family</option>
                    <option value="blog">Blog / Article</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={!hydrated || submitting}
                aria-busy={submitting}
                className="w-full py-4 bg-[#1E3A5F] text-white font-bold text-lg rounded-xl hover:bg-[#162d4a] transition-colors duration-200 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? 'Sending…' : 'Get My Free Quote →'}
              </button>
              <div className="mt-4 text-center space-y-1">
                <p className="text-xs text-slate-500">
                  By submitting, you agree to be contacted by a Disney cruise specialist. No spam, ever.
                </p>
                <p className="text-xs text-slate-400">
                  Booking services provided through{' '}
                  <span className="font-semibold text-slate-500">Boardwalk Travel Agency</span>
                  {' '}— your independent travel advisor
                </p>
              </div>
            </div>

          </form>
        </div>

        <HowWeWork className="mt-8 mb-10" />

        {/* Trust signals */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="flex items-start gap-3 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
            <Shield className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 text-sm">Free, No-Obligation Quote</p>
              <p className="text-xs text-slate-500">Zero pressure, zero commitment</p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
            <Star className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 text-sm">Independent Travel Advisor</p>
              <p className="text-xs text-slate-500">Through Boardwalk Travel Agency</p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
            <Phone className="w-5 h-5 text-[#1E3A5F] flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 text-sm">Our Service is 100% Free</p>
              <p className="text-xs text-slate-500">We earn a commission from the cruise line, not you</p>
            </div>
          </div>
        </div>

        {/* OBC Promo Banner */}
        <div className="rounded-2xl bg-[#1E3A5F] p-6 mb-2">
          <div className="flex items-center gap-3 mb-3">
            <Gift className="w-6 h-6 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
            <h2 className="font-fraunces text-xl font-bold text-white">Get Free Onboard Credit With Our Concierge Service</h2>
          </div>
          <p className="text-blue-200 text-sm mb-5">
            The bigger your cruise fare, the more free spending money we add to your onboard account. This perk is available when you book through our partner, Boardwalk Travel Agency.
          </p>

          {/* Example amounts */}
          <div className="rounded-xl overflow-hidden border border-white/10 mb-4">
            <div className="grid grid-cols-2 gap-2 px-4 py-2 bg-white/10">
              <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest">Cruise Fare</span>
              <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest text-right">Estimated OBC*</span>
            </div>
            <div className="divide-y divide-white/10">
              {OBC_EXAMPLE_FARES.map((exampleFare) => (
                <div key={exampleFare} className="grid grid-cols-2 gap-2 px-4 py-2.5 items-center hover:bg-white/5 transition-colors">
                  <span className="text-blue-100 text-sm">{formatUSD(exampleFare)}</span>
                  <span className="font-fraunces font-bold text-white text-right">{formatUSD(getOBC(exampleFare))}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="text-blue-300 text-xs">Not sure what your fare would earn?</p>
            <Link
              href="/tools/obc-calculator"
              className="inline-flex items-center gap-1.5 text-[#D4AF37] font-semibold text-sm hover:text-yellow-300 transition-colors flex-shrink-0"
            >
              <Gift className="w-4 h-4" aria-hidden="true" />
              Calculate My OBC →
            </Link>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10">
            <OBCDisclaimer />
          </div>
        </div>

        {/* Real client review — the text lives in src/lib/reviews.ts */}
        <GoogleReviewCard className="mt-6 mb-6" />

        {/* Agent Credentials */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <BadgeCheck className="w-5 h-5 text-[#1E3A5F] flex-shrink-0" />
            <h2 className="font-fraunces text-lg font-bold text-slate-900">Your Personal Disney Cruise Specialist</h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-1 space-y-3">
              <div className="flex items-start gap-3">
                <GraysonFamilyPhoto />
                <div>
                  <p className="font-semibold text-slate-900">Dr. Grayson Starbuck, DPT</p>
                  <p className="text-sm text-slate-500">Disney cruise specialist &amp; founder of GatGridCruises</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                No booking fees — the cruise line pays our commission, so you get expert concierge service at zero cost to you.
              </p>
            </div>
            <div className="sm:border-l sm:border-slate-200 sm:pl-6 space-y-2.5 text-sm">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div>
                  <span className="text-slate-500">Host Agency: </span>
                  <span className="font-semibold text-slate-800">Boardwalk Travel Agency</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div>
                  <span className="text-slate-500">CLIA: </span>
                  <span className="font-semibold text-slate-800">00039054</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div>
                  <span className="text-slate-500">FL Seller of Travel: </span>
                  <span className="font-semibold text-slate-800">ST43802</span>
                  <span className="text-slate-400 text-xs ml-1">(via Boardwalk Travel Agency)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
