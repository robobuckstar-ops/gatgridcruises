import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { AGENT_REPLY_TO, agentNotifyRecipients } from '@/lib/agent-inbox'
import { emailTransportConfigured, sendLifecycleEmail } from '@/lib/send-email'
import { sendPushover } from '@/lib/pushover'
import { ships } from '@/data/ships'
import {
  APPROVED_STATEROOM_REVIEWS,
  STATEROOM_REVIEW_CATEGORIES,
} from '@/data/stateroom-reviews'

// Stateroom review submissions from /tools/staterooms/reviews.
//
// Nothing a guest submits is posted automatically. The review is sent to
// Grayson for approval (email to the agent inbox plus a phone push), and only
// approved reviews, added by hand to src/data/stateroom-reviews.ts, ever show
// on the page. The request fails loudly if no alert could be delivered, so a
// guest is never told "thanks" for a review that reached nobody.
//
// This used to keep reviews in a module-level array, which a serverless deploy
// throws away between requests, and the page never called it anyway.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function sanitize(value: unknown, maxLen: number): string {
  return String(value ?? '').replace(/[<>]/g, '').trim().slice(0, maxLen)
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

interface SubmittedReview {
  shipName: string
  roomNumber: string
  category: string
  rating: number
  title: string
  body: string
  sailDate: string
  reviewerName: string
  email: string
  possibleBot: boolean
}

function approvalEmailHtml(r: SubmittedReview): string {
  const blank = '<em style="color:#94A3B8;">not provided</em>'
  const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating)
  const rows: [string, string][] = [
    ['Ship', escapeHtml(r.shipName)],
    ['Room', r.roomNumber ? escapeHtml(r.roomNumber) : blank],
    ['Category', escapeHtml(r.category)],
    ['Rating', `${stars} (${r.rating} of 5)`],
    ['Sail date', r.sailDate ? escapeHtml(r.sailDate) : blank],
    ['Display name', escapeHtml(r.reviewerName)],
    [
      'Email (not shown on the site)',
      r.email ? `<a href="mailto:${escapeHtml(r.email)}">${escapeHtml(r.email)}</a>` : blank,
    ],
  ]
  const rowsHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 10px;font-size:13px;color:#64748B;width:38%;">${k}</td><td style="padding:6px 10px;font-size:13px;color:#0F172A;font-weight:600;">${v}</td></tr>`,
    )
    .join('')
  const botNote = r.possibleBot
    ? `<div style="margin-bottom:16px;background:#FEE2E2;border-left:4px solid #B91C1C;padding:10px 14px;font-size:13px;color:#7F1D1D;line-height:1.5;"><strong>Possible bot.</strong> The form's hidden field was filled in. Autofill can do that too, so read it before deciding.</div>`
    : ''

  return `<!DOCTYPE html>
<html><body style="margin:0;background:#F1F5F9;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#F1F5F9;padding:24px 12px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
<tr><td style="background:#1E3A5F;padding:18px 24px;color:#D4AF37;font-family:Georgia,serif;font-size:18px;font-weight:bold;">Stateroom review waiting for your approval</td></tr>
<tr><td style="padding:22px 24px;">
${botNote}
<div style="margin-bottom:16px;background:#FEF3C7;border-left:4px solid #D4AF37;padding:10px 14px;font-size:13px;color:#78350F;line-height:1.5;">
<strong>Nothing has been posted.</strong> This review only goes on the Stateroom Reviews page if you approve it. Post it word for word or not at all.
</div>
<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:6px;overflow:hidden;">${rowsHtml}</table>
<div style="margin-top:18px;background:#F8FAFC;border-left:4px solid #1E3A5F;padding:12px 14px;font-size:14px;color:#334155;line-height:1.6;">
<strong>${escapeHtml(r.title)}</strong><br><br>${escapeHtml(r.body).replace(/\n/g, '<br>')}
</div>
<p style="margin:24px 0 0;font-size:11px;color:#94A3B8;">Submitted via gatgridcruises.com /tools/staterooms/reviews.</p>
</td></tr></table>
</td></tr></table></body></html>`
}

/** Approved reviews only. Submissions waiting for approval are never returned. */
export async function GET() {
  return NextResponse.json({ reviews: APPROVED_STATEROOM_REVIEWS })
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)

  // 5 reviews per hour per IP
  const { allowed, retryAfter } = checkRateLimit(ip, 'reviews', 5, 60 * 60 * 1000)
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    )
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid review data' }, { status: 400 })
  }

  const rating = Number(body.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Rating must be an integer 1–5' }, { status: 400 })
  }

  const shipId = sanitize(body.shipId, 50)
  const ship = ships.find(s => s.id === shipId)
  const category = sanitize(body.category, 50)
  const title = sanitize(body.title, 200)
  const reviewBody = sanitize(body.body, 4000)

  if (!ship || !title || !reviewBody) {
    return NextResponse.json({ error: 'Required fields missing' }, { status: 400 })
  }
  if (!(STATEROOM_REVIEW_CATEGORIES as readonly string[]).includes(category)) {
    return NextResponse.json({ error: 'Unknown stateroom category' }, { status: 400 })
  }

  const email = sanitize(body.email, 200).toLowerCase()
  if (email && !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: 'Email address looks invalid' }, { status: 400 })
  }

  const review: SubmittedReview = {
    shipName: ship.name,
    roomNumber: sanitize(body.roomNumber, 20),
    category,
    rating,
    title,
    body: reviewBody,
    sailDate: sanitize(body.sailDate, 20),
    reviewerName: sanitize(body.reviewerName, 100) || 'Anonymous',
    email,
    // The hidden field is usually a bot, but autofill can fill it too, so the
    // review is still delivered, clearly flagged, rather than dropped.
    possibleBot: Boolean(body._honeypot),
  }

  const flag = review.possibleBot ? ' [possible bot]' : ''
  const subject = `Stateroom review to approve${flag}: ${review.shipName}${
    review.roomNumber ? ` room ${review.roomNumber}` : ''
  } (${review.rating} of 5)`

  let emailOk = false
  if (emailTransportConfigured()) {
    const html = approvalEmailHtml(review)
    for (const to of agentNotifyRecipients()) {
      try {
        await sendLifecycleEmail({
          to,
          subject,
          html,
          fromName: 'GatGrid Reviews',
          // Reply goes to the guest when they left an address.
          replyTo: review.email || AGENT_REPLY_TO,
        })
        emailOk = true
      } catch (err) {
        console.error('[reviews] approval email failed:', err)
      }
    }
  } else {
    console.warn('[reviews] no email transport configured; approval email not sent')
  }

  // Awaited: a serverless invocation is frozen once it responds.
  const pushOk = await sendPushover({
    title: `Stateroom review to approve${flag}`,
    message: `${review.shipName}${review.roomNumber ? ` room ${review.roomNumber}` : ''}, ${review.rating} of 5, by ${review.reviewerName}\n${review.title}\n${emailOk ? 'Full review is in your email.' : `Email did NOT send. Review text:\n${review.body}`}`,
    priority: 0,
  })

  if (!emailOk && !pushOk) {
    console.error('[reviews] all delivery paths failed; review not delivered', {
      ship: review.shipName,
      title: review.title,
    })
    return NextResponse.json({ error: 'Submission failed' }, { status: 502 })
  }

  return NextResponse.json({ success: true, ...(review.possibleBot ? { flagged: true } : {}) })
}
