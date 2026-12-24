'use client'

import { useState, useMemo } from 'react'
import type { Sailing, Ship, Port } from '@/types/database'
import { SailingCard } from '@/components/ui/sailing-card'
import { GuestCountSelector } from '@/components/ui/guest-count-selector'
import { Search, SlidersHorizontal, X, Bell, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { ReportIssueForm } from '@/components/ui/report-issue-form'
import { PRICES_LAST_UPDATED } from '@/lib/constants'
import { ResidentRateAlert } from '@/components/ui/resident-rate-alert'
import { GuestQuotePrompt } from '@/components/ui/guest-quote-prompt'

type SortOption = 'score' | 'price_asc' | 'price_desc' | 'price_per_night' | 'date' | 'duration' | 'drop'
type SailingWithDrop = Sailing & { percentBelow: number }

function farePerNight(s: Sailing): number {
  return s.length_nights > 0 ? s.current_lowest_price / s.length_nights : Number.MAX_SAFE_INTEGER
}

interface DealGridProps {
  sailings: SailingWithDrop[]
  ships: Ship[]
  ports: Port[]
  /** Real "fares last verified" date from the catalog; falls back to the constant. */
  lastUpdated?: string
}

export function DealGrid({ sailings, ships, ports, lastUpdated }: DealGridProps) {
  const [search, setSearch] = useState('')
  const [selectedCruiseLines, setSelectedCruiseLines] = useState<string[]>([])
  const [selectedPorts, setSelectedPorts] = useState<string[]>([])
  const [lengthFilter, setLengthFilter] = useState<number[]>([])
  const [minScore, setMinScore] = useState(0)
  const [maxPrice, setMaxPrice] = useState(0)
  const [privateIsland, setPrivateIsland] = useState(false)
  // Default to the soonest sail date. "Best Deal Score" ranks by fare per
  // night, which puts one region's sailings at the top of the whole list.
  const [sortBy, setSortBy] = useState<SortOption>('date')
  const [showFilters, setShowFilters] = useState(false)
  const [guestCount, setGuestCount] = useState(2)
  const [specialRates, setSpecialRates] = useState<string[]>([])

  const lengthOptions = [3, 4, 5, 7]

  // "Biggest Price Drop" needs real price history. Hide the option until
  // at least one sailing has a real drop to sort by.
  const hasPriceDrops = useMemo(() => sailings.some(s => s.percentBelow > 0), [sailings])

  const SPECIAL_RATE_OPTIONS = [
    { id: 'florida', label: '🌴 FL Resident' },
    { id: 'socal', label: '🌊 SoCal Resident' },
    { id: 'canada', label: '🍁 Canadian Resident' },
    { id: 'ap', label: '🎟️ Annual Passholder' },
  ] as const

  const toggleSpecialRate = (id: string) => {
    setSpecialRates(prev => (prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]))
  }

  // Unique cruise lines from ships in active sailings
  const cruiseLines = useMemo(() => {
    const lines = new Set<string>()
    sailings.forEach(s => {
      const line = s.ship?.cruise_line || (s.ship?.name?.split(' ')[0] ?? 'Other')
      lines.add(line)
    })
    return Array.from(lines).sort()
  }, [sailings])

  const filtered = useMemo(() => {
    let results = [...sailings]

    if (search) {
      const q = search.toLowerCase()
      results = results.filter(s =>
        s.itinerary_name.toLowerCase().includes(q) ||
        s.ship?.name.toLowerCase().includes(q) ||
        s.departure_port?.name.toLowerCase().includes(q)
      )
    }

    if (selectedCruiseLines.length) {
      results = results.filter(s => {
        const line = s.ship?.cruise_line || (s.ship?.name?.split(' ')[0] ?? 'Other')
        return selectedCruiseLines.includes(line)
      })
    }

    if (selectedPorts.length) {
      results = results.filter(s => selectedPorts.includes(s.departure_port_id))
    }

    if (lengthFilter.length) {
      results = results.filter(s => {
        if (lengthFilter.includes(7) && s.length_nights >= 7) return true
        return lengthFilter.includes(s.length_nights)
      })
    }

    // Score filter: the stored score, which comes from the fare per person, per night
    if (minScore > 0) {
      results = results.filter(s => (s.sailing_score ?? 0) >= minScore)
    }

    if (maxPrice > 0) {
      results = results.filter(s => s.current_lowest_price <= maxPrice)
    }

    if (privateIsland) {
      results = results.filter(s =>
        s.itinerary_details?.some(day =>
          day.port?.toLowerCase().includes('castaway cay') ||
          day.port?.toLowerCase().includes('lighthouse point')
        )
      )
    }

    switch (sortBy) {
      case 'score':
        // Stored score (fare per person, per night). Ties go to the lower
        // fare per night, then the earlier sail date.
        results.sort((a, b) =>
          (b.sailing_score ?? 0) - (a.sailing_score ?? 0) ||
          farePerNight(a) - farePerNight(b) ||
          a.sail_date.localeCompare(b.sail_date)
        )
        break
      case 'price_asc':
        results.sort((a, b) => a.current_lowest_price - b.current_lowest_price)
        break
      case 'price_desc':
        results.sort((a, b) => b.current_lowest_price - a.current_lowest_price)
        break
      case 'price_per_night':
        results.sort((a, b) =>
          (a.current_lowest_price / a.length_nights) - (b.current_lowest_price / b.length_nights)
        )
        break
      case 'date':
        results.sort((a, b) => a.sail_date.localeCompare(b.sail_date))
        break
      case 'duration':
        results.sort((a, b) => a.length_nights - b.length_nights)
        break
      case 'drop':
        results.sort((a, b) => b.percentBelow - a.percentBelow)
        break
    }

    return results
  }, [sailings, search, selectedCruiseLines, selectedPorts, lengthFilter, minScore, maxPrice, privateIsland, sortBy])

  const activeFilterCount = [
    selectedCruiseLines.length > 0,
    selectedPorts.length > 0,
    lengthFilter.length > 0,
    minScore > 0,
    maxPrice > 0,
    privateIsland,
    specialRates.length > 0,
  ].filter(Boolean).length

  const clearFilters = () => {
    setSelectedCruiseLines([])
    setSelectedPorts([])
    setLengthFilter([])
    setMinScore(0)
    setMaxPrice(0)
    setPrivateIsland(false)
    setSpecialRates([])
    setSearch('')
  }

  const toggleCruiseLine = (line: string) => {
    setSelectedCruiseLines(prev =>
      prev.includes(line) ? prev.filter(l => l !== line) : [...prev, line]
    )
  }

  const togglePort = (id: string) => {
    setSelectedPorts(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const toggleLength = (len: number) => {
    setLengthFilter(prev =>
      prev.includes(len) ? prev.filter(l => l !== len) : [...prev, len]
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Page header */}
      <div className="bg-gradient-to-br from-slate-900 via-[#1E3A5F] to-slate-900 text-white border-b border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">
                Disney Cruise Deals
              </h1>
              <p className="text-blue-200 text-lg">
                {sailings.length} sailings tracked and scored by value — filter by ship, port,
                duration, and guest count.
              </p>
              <p className="text-blue-400 text-sm mt-1">
                Fares last verified {lastUpdated ?? PRICES_LAST_UPDATED} — a starting point for comparison, not a live quote.
              </p>
            </div>

            {/* The header used to only mention quotes in prose. This is the page's
                single conversion action, so it gets a real button above the fold. */}
            <div className="flex-shrink-0">
              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#D4AF37] text-[#0a1628] font-bold hover:bg-yellow-300 transition-colors shadow-lg shadow-yellow-900/30 w-full sm:w-auto"
              >
                Get Exact Pricing — Free Quote
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <p className="text-blue-300 text-xs mt-2 lg:text-right">
                No obligation · free onboard credit when you book with us
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Guest count selector — prominent, sticky-feeling */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
          <GuestCountSelector value={guestCount} onChange={setGuestCount} />
          <p className="text-xs text-slate-400">Estimated all-in pricing for default 2-guest cabins</p>
        </div>
        <GuestQuotePrompt guestCount={guestCount} className="mb-6" />

        {/* Search and filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search sailings, ships, ports..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-[#1E3A5F]"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
                showFilters || activeFilterCount > 0
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="bg-[#D4AF37] text-slate-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="date">Sail Date</option>
              <option value="score">Best Deal Score</option>
              <option value="price_per_night">$/Person/Night</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="duration">Duration</option>
              {hasPriceDrops && <option value="drop">Biggest Price Drop</option>}
            </select>
          </div>
        </div>

        {/* Expandable filter panel */}
        {showFilters && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6 space-y-5">
            {/* Cruise Lines */}
            <div>
              <p id="cruise-line-filter-label" className="block text-sm font-semibold text-slate-700 mb-2">
                Cruise Line
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cruise-line-filter-label">
                {cruiseLines.map(line => (
                  <button
                    key={line}
                    onClick={() => toggleCruiseLine(line)}
                    aria-pressed={selectedCruiseLines.includes(line)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      selectedCruiseLines.includes(line)
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-[#1E3A5F]'
                    }`}
                  >
                    {line}
                  </button>
                ))}
              </div>
            </div>

            {/* Ports */}
            <div>
              <p id="departure-port-filter-label" className="block text-sm font-semibold text-slate-700 mb-2">
                Departure Port
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="departure-port-filter-label">
                {ports
                  .filter(p => sailings.some(s => s.departure_port_id === p.id))
                  .map(port => (
                    <button
                      key={port.id}
                      onClick={() => togglePort(port.id)}
                      aria-pressed={selectedPorts.includes(port.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selectedPorts.includes(port.id)
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                          : 'bg-white text-slate-600 border-slate-300 hover:border-[#1E3A5F]'
                      }`}
                    >
                      {port.name}
                    </button>
                  ))}
              </div>
            </div>

            {/* Length */}
            <div>
              <p id="cruise-length-label" className="block text-sm font-semibold text-slate-700 mb-2">
                Cruise Length
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cruise-length-label">
                {lengthOptions.map(len => (
                  <button
                    key={len}
                    onClick={() => toggleLength(len)}
                    aria-pressed={lengthFilter.includes(len)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      lengthFilter.includes(len)
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-[#1E3A5F]'
                    }`}
                  >
                    {len === 7 ? '7+ nights' : `${len} nights`}
                  </button>
                ))}
              </div>
            </div>

            {/* Score and Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="deal-min-score" className="block text-sm font-semibold text-slate-700 mb-2">
                  Min Score: {minScore || 'Any'}
                </label>
                <input
                  id="deal-min-score"
                  type="range"
                  min={0}
                  max={100}
                  value={minScore}
                  onChange={e => setMinScore(Number(e.target.value))}
                  aria-label={`Minimum deal score: ${minScore || 'Any'}`}
                  className="w-full accent-[#1E3A5F]"
                />
                <p className="mt-1 text-xs text-slate-500">
                  The score comes from the fare per person, per night. A higher score means a lower fare per night.
                </p>
              </div>
              <div>
                <label htmlFor="deal-max-price" className="block text-sm font-semibold text-slate-700 mb-2">
                  Max Price: {maxPrice ? `$${maxPrice.toLocaleString()}` : 'Any'}
                </label>
                <input
                  id="deal-max-price"
                  type="range"
                  min={0}
                  max={10000}
                  step={500}
                  value={maxPrice}
                  onChange={e => setMaxPrice(Number(e.target.value))}
                  aria-label={`Maximum price: ${maxPrice ? `$${maxPrice.toLocaleString()}` : 'Any'}`}
                  className="w-full accent-[#1E3A5F]"
                />
              </div>
            </div>

            {/* Private Island */}
            <div>
              <p id="special-stops-label" className="block text-sm font-semibold text-slate-700 mb-2">
                Special Stops
              </p>
              <button
                onClick={() => setPrivateIsland(prev => !prev)}
                aria-pressed={privateIsland}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  privateIsland
                    ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                    : 'bg-white text-slate-600 border-slate-300 hover:border-[#1E3A5F]'
                }`}
              >
                <span aria-hidden="true">🏝️</span>
                Private Island
              </button>
              <p className="text-xs text-slate-400 mt-1">Castaway Cay or Lighthouse Point</p>
            </div>

            {/* Special / Resident Rates */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Special Rates
              </label>
              <p className="text-xs text-slate-500 mb-2">
                Resident and passholder rates aren&apos;t tracked in real-time — sign up for alerts when they become available.
              </p>
              <div className="flex flex-wrap gap-2">
                {SPECIAL_RATE_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => toggleSpecialRate(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      specialRates.includes(opt.id)
                        ? 'bg-[#D4AF37] text-slate-900 border-[#D4AF37]'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {specialRates.length > 0 && (
                <div className="mt-3 space-y-3">
                  {specialRates.includes('florida') && <ResidentRateAlert rateType="florida" />}
                  {specialRates.includes('socal') && <ResidentRateAlert rateType="socal" />}
                  {specialRates.includes('canada') && <ResidentRateAlert rateType="canada" />}
                  {specialRates.includes('ap') && <ResidentRateAlert rateType="ap" />}
                </div>
              )}
            </div>

            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#1E3A5F]"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Results count */}
        <p className="text-sm text-slate-500 mb-4">
          Showing {filtered.length} of {sailings.length} sailings
        </p>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((sailing, index) => (
              <div key={sailing.id} className={index === 11 ? 'contents' : ''}>
                <div className="relative">
                  <SailingCard
                    sailing={sailing}
                    percentBelow={sailing.percentBelow}
                    guestCount={guestCount}
                  />
                  {/* Merchandising pill — only for drops big enough to be worth calling out */}
                  {sailing.percentBelow >= 10 && (
                    <span className="pointer-events-none absolute top-4 right-4 z-10 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#D4AF37] border border-[#D4AF37] text-slate-900 text-[10px] font-bold whitespace-nowrap shadow-sm">
                      <span aria-hidden="true">▼</span> {Math.round(sailing.percentBelow)}% price drop
                    </span>
                  )}
                  {/* Insert ad after 6th card */}
                </div>
                {/* Email CTA after 11th card (0-indexed) */}
                {index === 11 && (
                  <div className="col-span-1 md:col-span-2 lg:col-span-3">
                    <div className="rounded-xl bg-gradient-to-r from-[#0a1628] to-[#1E3A5F] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#D4AF37]/20 flex items-center justify-center">
                        <Bell className="w-6 h-6 text-[#D4AF37]" aria-hidden="true" />
                      </div>
                      <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-white font-bold text-lg mb-1">Never miss a price drop</h3>
                        <p className="text-blue-200 text-sm">Get personal email alerts when prices drop on sailings like these. Free, no spam.</p>
                      </div>
                      <Link
                        href="/deal-alerts"
                        className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-[#D4AF37] text-[#0a1628] font-bold rounded-lg hover:bg-yellow-300 transition-colors text-sm whitespace-nowrap"
                      >
                        Get Free Alerts
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-lg text-slate-500 mb-2">
              No sailings match your filters
            </p>
            <button
              onClick={clearFilters}
              className="text-sm text-[#1E3A5F] hover:text-[#162d4a] font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}


        {/* Report an Issue */}
        <div className="mt-8">
          <ReportIssueForm />
        </div>
      </div>
    </div>
  )
}
