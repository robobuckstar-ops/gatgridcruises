import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Plane,
  Bell,
  Calendar,
  TrendingDown,
  Search,
  MapPin,
  Clock,
  ExternalLink,
  ArrowRight,
} from 'lucide-react'

export const metadata: Metadata = {
  alternates: { canonical: '/flight-deals' },
  title: 'Flight Tips and Free Fare Alerts for Your Cruise — GatGrid Cruises',
  description:
    'How to find a good flight to your cruise port: set a free fare alert in Google Flights, compare nearby airports and add bag fees before you book.',
  openGraph: {
    title: 'Find a Better Flight to Your Cruise',
    description:
      'Set a free fare alert for your route, compare nearby airports and add bag fees before you book. Flight tips for cruisers.',
    url: 'https://gatgridcruises.com/flight-deals',
    images: [
      {
        url: 'https://gatgridcruises.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'GatGridCruises flight tips',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Flight Tips for Cruisers',
    description: 'How to set a free fare alert and find a good flight to your cruise port.',
    images: ['https://gatgridcruises.com/og-image.png'],
  },
}

const HOW_IT_WORKS = [
  {
    icon: Search,
    title: 'Search your route in Google Flights',
    desc: 'Enter your home airport, the airport near your cruise port and your dates. Aim to land the day before you sail.',
  },
  {
    icon: Bell,
    title: 'Turn on Track prices',
    desc: 'Sign in to Google and switch on Track prices for that search. Google emails you when the fare for your route changes. It is free.',
  },
  {
    icon: Calendar,
    title: 'Check Southwest too',
    desc: "Search the same dates on Southwest's site and compare the total with bags. If your dates are not on sale yet, look again in a few weeks.",
  },
]

const FLIGHT_TIPS = [
  {
    title: 'Fly in the day before',
    desc: "Cruise lines won't wait for a delayed plane. Booking the flight to arrive the night before — and a port-area hotel — turns a stressful morning into a relaxed one.",
    icon: Clock,
  },
  {
    title: "Use Southwest's 24-hour rule",
    desc: 'Southwest lets you cancel for full Travel Funds (no fee). Book early, then rebook if a better fare drops. Cruisers do this constantly to lock in cheap dates.',
    icon: TrendingDown,
  },
  {
    title: 'Check MCO, MIA, AND FLL',
    desc: 'For Port Canaveral, MCO is closest, but FLL is sometimes $200+ cheaper and only 3 hours by shuttle. Compare all three before you book.',
    icon: MapPin,
  },
  {
    title: 'Tuesday/Wednesday departures',
    desc: 'Mid-week flights are typically 15–30% cheaper than Saturday flights. If your cruise sails Sunday, flying in Friday or Saturday morning often saves a lot.',
    icon: Calendar,
  },
  {
    title: 'Check how far out Southwest is selling',
    desc: "Southwest used to sell flights only about six months ahead. In 2026 it has been selling 10 months or more ahead. Search your dates on Southwest's site to see if they are on sale yet.",
    icon: Bell,
  },
  {
    title: 'Use credit card travel portals',
    desc: 'Chase Ultimate Rewards and Capital One Travel often beat published cash fares by 20–25% when redeeming points. Pair with our credit card hacks guide.',
    icon: Plane,
  },
]

const FLIGHT_RESOURCES = [
  {
    name: 'Southwest Airlines',
    desc: 'Flies to Orlando, Fort Lauderdale and other cruise gateways. Checked bags now cost extra on most fares, so compare the total.',
    href: 'https://www.southwest.com/',
  },
  {
    name: 'Google Flights',
    desc: 'Best for date-flexible searches and price tracking across all airlines.',
    href: 'https://www.google.com/flights',
  },
  {
    name: 'Kayak Explore',
    desc: 'See cheap fares from your home airport to MCO/MIA/FLL on a calendar grid.',
    href: 'https://www.kayak.com/explore/',
  },
  {
    name: "Going (formerly Scott's Cheap Flights)",
    desc: 'Mistake fares and big sales — useful for international cruise embarks.',
    href: 'https://www.going.com/',
  },
  {
    name: 'Hopper',
    desc: 'Predicts whether to buy now or wait. Decent for non-Southwest carriers.',
    href: 'https://www.hopper.com/',
  },
]

export default function FlightDealsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1E3A5F] via-[#162d4a] to-[#0f1f33] py-20 md:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="flex justify-center mb-5">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#D4AF37] text-sm font-semibold">
                <Plane className="w-4 h-4" aria-hidden="true" />
                Free tools · Built for cruisers
              </span>
            </div>

            <h1 className="font-fraunces text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Find a Better Flight to Your Cruise
            </h1>

            <p className="text-lg md:text-xl text-blue-200 max-w-2xl mx-auto leading-relaxed">
              Fares change often. Here is how to set a free fare alert for your route, plus tips for flying to your cruise port.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/flights"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#D4AF37] text-[#0a1628] font-bold text-sm rounded-lg hover:bg-yellow-300 transition-colors"
            >
              <Plane className="w-4 h-4" aria-hidden="true" />
              Build My Flight Search
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href="https://www.google.com/flights"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-white/30 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors"
            >
              Open Google Flights
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-fraunces text-3xl md:text-4xl font-bold text-slate-900 text-center mb-4">
            How to set a free fare alert
          </h2>
          <p className="text-center text-slate-600 mb-12 max-w-xl mx-auto">
            Google Flights watches the fare for you at no cost. It takes about two minutes to set up.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="p-6 rounded-xl border border-slate-200 hover:border-[#1E3A5F] transition-colors"
              >
                <div className="w-12 h-12 rounded-lg bg-[#1E3A5F]/10 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-[#1E3A5F]" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tips */}
      <section className="bg-slate-50 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-fraunces text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              6 ways to find cheap flights to your cruise port
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Six things that help cruisers find a better fare.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FLIGHT_TIPS.map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="p-6 rounded-xl bg-white border border-slate-200 hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-lg bg-[#D4AF37]/15 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-[#1E3A5F]" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resources */}
      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-fraunces text-3xl md:text-4xl font-bold text-slate-900 text-center mb-4">
            Where to look for deals
          </h2>
          <p className="text-center text-slate-600 mb-10 max-w-xl mx-auto">
            Bookmark these and compare before you book.
          </p>

          <div className="space-y-3">
            {FLIGHT_RESOURCES.map(({ name, desc, href }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-4 p-5 rounded-xl border border-slate-200 hover:border-[#1E3A5F] hover:bg-slate-50 transition-colors group"
              >
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-[#1E3A5F] flex items-center gap-2">
                    {name}
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </h3>
                  <p className="text-slate-600 text-sm mt-1">{desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#0a1628] py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <Plane className="w-10 h-10 text-[#D4AF37] mx-auto mb-4" aria-hidden="true" />
          <h2 className="font-fraunces text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to search?
          </h2>
          <p className="text-blue-200 mb-8 max-w-xl mx-auto">
            Build a flight search with your dates and airports filled in, then turn on price tracking for your route.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/flights"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#D4AF37] text-[#0a1628] font-bold text-sm rounded-lg hover:bg-yellow-300 transition-colors"
            >
              <Plane className="w-4 h-4" aria-hidden="true" />
              Build My Flight Search
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href="https://www.google.com/flights"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-white/30 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors"
            >
              Open Google Flights
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-8 text-blue-400 text-sm">
            Already booked your cruise?{' '}
            <Link href="/tools/flights" className="text-[#D4AF37] hover:underline">
              Try the Flight Finder →
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
