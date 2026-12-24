import Link from 'next/link'
import {
  TrendingDown,
  Plane,
  ArrowRight,
  Search,
  Ship,
  Zap,
  CreditCard,
  Users,
  Sparkles,
  MapPin,
  Clock,
  Trophy,
  Gift,
  ShieldCheck,
  Anchor,
  Star,
  BookOpen,
} from 'lucide-react'
import { SailingCard } from '@/components/ui/sailing-card'
import { EmailSignup } from '@/components/ui/email-signup'
import { GetQuoteCTA } from '@/components/get-quote-cta'
import { HomeDeals } from '@/components/ui/home-deals'
import { FeaturedDealCard } from '@/components/ui/featured-deal-card'
import { GoogleReviewCard } from '@/components/ui/google-review'
import {
  getBiggestPriceDrops,
  getShips,
  getSailings,
  getLastMinuteDeals,
  getFeaturedDeal,
} from '@/lib/data'

// Sailing lists are filtered against "today" in America/Chicago, so this page
// has to render per request — prerendering would freeze the expiry cutoff at
// build time and keep departed sailings on the page until the next deploy.
export const dynamic = 'force-dynamic'

export const metadata = {
  alternates: { canonical: '/' },
  title: 'Disney Cruise Deal Finder — GatGridCruises',
  description:
    'Find the best Disney cruise deals with our Deal Score system. Compare prices, filter by ship, duration, and guest count. Honest advice, no booking pressure.',
  openGraph: {
    title: 'Disney Cruise Deal Finder — GatGridCruises',
    description:
      'Find the best Disney cruise deals with our Deal Score system. Filter by ship, duration, and guests.',
    url: 'https://gatgridcruises.com',
    images: [{ url: 'https://gatgridcruises.com/og-image.png', width: 1200, height: 630, alt: 'GatGridCruises — Magically Valuable Disney Cruises' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Disney Cruise Deal Finder — GatGridCruises',
    description: 'Find the best Disney cruise deals with our Deal Score system. Filter by ship, duration, and guests.',
    images: ['https://gatgridcruises.com/og-image.png'],
  },
}

export default async function Home() {
  const allSailings = getSailings()
  const priceDrops = getBiggestPriceDrops()
  const ships = getShips()
  const lastMinuteDealsList = getLastMinuteDeals().slice(0, 3)
  const featuredDeal = getFeaturedDeal()

  const priceDropsWithSnapshots = priceDrops.map((sailing) => {
    const drop = 'drop' in sailing ? (sailing as any).drop : 0
    return { ...sailing, percentBelow: Math.round(drop) }
  })

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-[#0a1628] to-slate-900 text-white py-16 md:py-28">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-[120px]"></div>
        </div>

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-fraunces text-5xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight leading-[1.05]">
            The Smarter Way to<br className="hidden md:block" /> Plan a Disney Cruise
          </h1>

          <p className="font-inter text-lg md:text-xl text-blue-100 mb-9 max-w-2xl mx-auto leading-relaxed">
            Real-time deal tracking, honest guides, and free tools — everything you need
            before you book Disney Cruise Line.
          </p>

          {/* One primary action. The quote path is still one tap away, but it no
              longer competes with the deals CTA for the same visual weight. */}
          <div className="flex flex-col items-center gap-4">
            <Link
              href="/deals"
              className="inline-flex items-center justify-center gap-2.5 px-10 py-4 rounded-xl bg-[#D4AF37] text-[#0a1628] font-bold text-lg hover:bg-yellow-300 transition-colors duration-200 shadow-xl shadow-yellow-900/30 w-full sm:w-auto"
            >
              <TrendingDown className="w-5 h-5" aria-hidden="true" />
              View Current Deals
            </Link>
            <p className="text-blue-200 text-sm">
              Ready to book?{' '}
              <Link
                href="/book"
                className="font-semibold text-white underline decoration-[#D4AF37] decoration-2 underline-offset-4 hover:text-[#D4AF37] transition-colors"
              >
                Get a free quote
              </Link>{' '}
              — no obligation, and we&apos;ll add onboard credit.
            </p>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-slate-800 border-y border-white/5 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {([
              { icon: ShieldCheck, text: 'Independent advisor', sub: 'booking through Boardwalk Travel Agency, a registered seller of travel' },
              { icon: Anchor, text: 'Powered by Real Cruise Experience', sub: undefined },
              { icon: Star, text: 'Personal Concierge Service', sub: undefined },
              { icon: TrendingDown, text: 'Price Drop Watch', sub: undefined },
            ] as const).map(({ icon: Icon, text, sub }) => (
              <div key={text} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#D4AF37]/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white leading-tight">{text}</p>
                  {sub && <p className="text-xs text-blue-400">{sub}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Deal Hero Card */}
      {featuredDeal && (
        <section className="bg-gradient-to-b from-slate-900 to-slate-800 py-12 md:py-16" aria-labelledby="featured-deal-heading">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 mb-6">
              <h2 id="featured-deal-heading" className="sr-only">Featured Deal</h2>
            </div>
            <FeaturedDealCard {...featuredDeal} />
          </div>
        </section>
      )}

      {/* Last-Minute Deals */}
      <section className="bg-gradient-to-br from-slate-900 to-[#1E3A5F] py-16 md:py-20" aria-labelledby="last-minute-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-12">
            <Zap className="w-8 h-8 text-[#D4AF37]" aria-hidden="true" />
            <h2 id="last-minute-heading" className="font-fraunces text-3xl md:text-4xl font-bold text-white">
              Last-Minute Steals
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {lastMinuteDealsList.map((sailing) => (
              <SailingCard key={sailing.id} sailing={sailing} />
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/deals/last-minute"
              className="inline-flex items-center gap-2 text-[#D4AF37] font-semibold hover:text-yellow-300 transition-colors"
            >
              View All Last-Minute Deals <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Deal Finder Section */}
      <section className="bg-gradient-to-b from-slate-50 to-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-fraunces text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Disney Cruise Deal Finder
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto">
              Filter by ship, duration, and guest count. Prices update in real time.
            </p>
          </div>

          <HomeDeals sailings={allSailings} ships={ships} />
        </div>
      </section>

      {/* Biggest Price Drops */}
      <section className="bg-white py-16 md:py-20 border-t border-slate-100" aria-labelledby="price-drops-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-10">
            <TrendingDown className="w-7 h-7 text-[#1E3A5F]" aria-hidden="true" />
            <h2 id="price-drops-heading" className="font-fraunces text-3xl md:text-4xl font-bold text-slate-900">
              Biggest Price Drops This Week
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {priceDropsWithSnapshots.map((sailing) => (
              <SailingCard
                key={sailing.id}
                sailing={sailing}
                percentBelow={sailing.percentBelow}
              />
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/deals"
              className="inline-flex items-center gap-2 text-[#1E3A5F] font-semibold hover:text-[#0a1628] transition-colors"
            >
              View All Deals <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Tools */}
      <section className="bg-white py-16 md:py-20 border-t border-slate-100" aria-labelledby="tools-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="tools-heading" className="font-fraunces text-3xl md:text-4xl font-bold text-slate-900 mb-10 text-center">
            Planning Tools
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { href: '/search', icon: Search, label: 'AI Cruise Finder', desc: 'Describe your dream cruise in plain English' },
              { href: '/tools/flights', icon: Plane, label: 'Flight Finder', desc: 'Best flights to your departure port' },
              { href: '/tools/credit-cards', icon: CreditCard, label: 'Credit Card Hack', desc: 'The best card combo for Disney cruises' },
              { href: '/travel-hacks', icon: Sparkles, label: 'Travel Hacks', desc: 'Insider strategies to cruise cheaper — or free' },
            ].map(({ href, icon: Icon, label, desc }) => (
              <Link
                key={href}
                href={href}
                className="group p-5 rounded-xl border-2 border-slate-200 hover:border-[#1E3A5F] hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#1E3A5F]/10 group-hover:bg-[#1E3A5F] mb-3 transition-colors">
                  <Icon className="w-5 h-5 text-[#1E3A5F] group-hover:text-[#D4AF37]" aria-hidden="true" />
                </div>
                <h3 className="font-fraunces text-base font-bold text-slate-900 mb-1 group-hover:text-[#1E3A5F] transition-colors">
                  {label}
                </h3>
                <p className="text-slate-500 text-xs leading-snug">{desc}</p>
              </Link>
            ))}
          </div>

          {/* Free lead-magnet guide — the lowest-commitment entry point we have. */}
          <div className="mt-8 rounded-2xl border-2 border-[#D4AF37]/50 bg-gradient-to-br from-[#0a1628] to-[#1E3A5F] p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-[#D4AF37]" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h3 className="font-fraunces text-xl md:text-2xl font-bold text-white mb-1.5">
                First Disney cruise? Grab the free guide.
              </h3>
              <p className="text-blue-200 text-sm leading-relaxed">
                Booking windows, what&apos;s included, dining rotation, packing, and port-day
                strategy — one PDF, no cost, instant download.
              </p>
            </div>
            <Link
              href="/free-guide"
              className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#D4AF37] text-[#0a1628] font-bold rounded-xl hover:bg-yellow-300 transition-colors text-sm whitespace-nowrap"
            >
              Get the Free Guide
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Concierge Service Promo */}
      <section className="bg-gradient-to-b from-slate-900 to-[#1E3A5F] py-16 md:py-20" aria-labelledby="concierge-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-sm font-semibold px-4 py-1.5 rounded-full mb-5 uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              For GatGrid Clients
            </div>
            <h2 id="concierge-heading" className="font-fraunces text-3xl md:text-4xl font-bold text-white mb-4">
              Your Personal Cruise Concierge
            </h2>
            <p className="text-blue-200 text-lg max-w-2xl mx-auto">
              Connect through GatGrid and get more than expert research — a dedicated concierge from our partner Boardwalk Travel for every step of your trip, at no extra cost.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {[
              { icon: Clock, title: 'Milestone Reminders', desc: 'We ping you when booking windows, payment deadlines, and activity reservations open — so you never miss a beat.' },
              { icon: Plane, title: 'Flight Monitoring', desc: 'We watch your flights for price drops and alert you to schedule changes before they cause trip-day chaos.' },
              { icon: MapPin, title: 'Personal Prep Guidance', desc: 'Port tips, what to pack, when to arrive — tailored advice specific to your ship, dates, and ports.' },
              { icon: Gift, title: 'Free Onboard Credit', desc: 'GatGrid clients receive free OBC added to their stateroom account through Boardwalk Travel. Spend it on spa, dining, or excursions.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-colors">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/25 mb-4">
                  <Icon className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
                </div>
                <h3 className="font-fraunces text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-blue-200 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* Real client review — the text lives in src/lib/reviews.ts */}
          <GoogleReviewCard variant="dark" className="max-w-3xl mx-auto mb-10" />

          <div className="text-center">
            <Link
              href="/concierge"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-[#D4AF37] text-[#1E3A5F] font-bold hover:bg-yellow-300 transition-colors shadow-lg shadow-yellow-900/20"
            >
              Learn About Our Concierge Service
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* OBC Value Proposition */}
      <section className="bg-[#162d4a] border-y-2 border-[#D4AF37]/60 py-14 md:py-18" aria-labelledby="obc-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <Gift className="w-7 h-7 text-[#D4AF37]" aria-hidden="true" />
                <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest">Exclusive Perk</span>
              </div>
              <h2 id="obc-heading" className="font-fraunces text-3xl md:text-4xl font-bold text-white mb-3">
                Get Free Onboard Credit on Every Booking*
              </h2>
              <p className="text-blue-200 text-base max-w-xl">
                Connect through GatGrid and our partner Boardwalk Travel will add free spending money to your onboard account — for spa, dining, excursions, and more. Zero extra cost to you.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Link
                href="/tools/obc-calculator"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D4AF37] text-[#1E3A5F] font-bold hover:bg-yellow-300 transition-colors"
              >
                <Gift className="w-4 h-4" aria-hidden="true" />
                Calculate My OBC
              </Link>
              <Link
                href="/onboard-credit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-white/30 text-white font-semibold hover:bg-white/10 transition-colors text-sm"
              >
                Learn More
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <p className="mt-6 text-xs text-blue-300/70 max-w-3xl">
            * OBC is based on your total cruise fare before taxes and port fees. Applied after final payment via Boardwalk Travel Agency. Has no cash value, cannot be combined with other agent promotions, and is forfeited if the booking is cancelled or transferred. <Link href="/onboard-credit" className="underline hover:text-blue-200">Full terms</Link>.
          </p>
        </div>
      </section>

      {/* Email Signup Section */}
      <section className="bg-slate-900 py-16 md:py-20" aria-labelledby="newsletter-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-10">
            <div className="flex-1 text-center lg:text-left">
              <h2 id="newsletter-heading" className="font-fraunces text-3xl md:text-4xl font-bold text-white mb-4">
                Never Miss a Price Drop
              </h2>
              <p className="text-blue-200 text-lg mb-6 max-w-lg mx-auto lg:mx-0">
                Get notified when Disney cruise prices drop on your preferred dates. Our AI scans hundreds of sailings every day — you only hear about the ones worth booking.
              </p>
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start text-sm text-blue-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
                  Weekly deal digest every Sunday
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
                  Mid-week price drop alerts
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
                  Personal reply from Grayson
                </span>
              </div>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[400px]">
              <div className="bg-white/10 border border-white/20 rounded-2xl p-6 sm:p-8">
                <p className="text-[#D4AF37] font-semibold text-sm mb-1">Free deal alerts</p>
                <p className="text-white font-fraunces text-xl font-bold mb-5">Join Our Disney Cruise Community</p>
                <EmailSignup />
                <p className="text-blue-300 text-xs mt-3 text-center">
                  No spam. Unsubscribe anytime. Sent by Grayson, not a bot.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solo Cruising CTA Banner */}
      <section className="bg-[#0a1628] border-y border-white/5 py-16 md:py-20" aria-labelledby="solo-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-8 h-8 text-[#D4AF37]" aria-hidden="true" />
                <h2 id="solo-heading" className="font-fraunces text-3xl md:text-4xl font-bold text-white">
                  Cruising Solo?
                </h2>
              </div>
              <p className="text-blue-200 text-lg">
                Discover our dedicated solo traveler hub with tips, deals, and community
              </p>
            </div>
            <div>
              <Link
                href="/solo-cruising"
                className="inline-flex items-center justify-center px-8 py-3 rounded-lg bg-[#D4AF37] text-[#1E3A5F] font-bold hover:bg-yellow-300 transition-colors duration-200"
              >
                Explore Solo Cruising
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Get a Quote CTA */}
      <GetQuoteCTA />

      {/* Ship Quick Links */}
      <section className="bg-slate-50 py-12 border-t border-slate-200" aria-labelledby="fleet-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 justify-center mb-6">
            <Ship className="w-5 h-5 text-slate-500" aria-hidden="true" />
            <h2 id="fleet-heading" className="font-fraunces text-xl font-bold text-slate-700">
              Explore Disney&apos;s Fleet
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {ships.map((ship) => (
              <Link
                key={ship.id}
                href={`/ships/${ship.slug}`}
                className="px-5 py-2 rounded-full bg-white text-[#1E3A5F] font-semibold text-sm border border-blue-200 hover:bg-[#1E3A5F] hover:text-white transition-colors duration-200 shadow-sm"
              >
                {ship.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
