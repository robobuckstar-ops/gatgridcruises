import { NextRequest, NextResponse } from 'next/server'
import {
  ADMIN_SESSION_COOKIE,
  getAdminSecret,
  isValidAdminSessionCookie,
} from '@/lib/admin-session-edge'

const SCRAPER_PATTERNS = [
  /python-requests/i,
  /scrapy/i,
  /\bwget\b/i,
  /\bcurl\b/i,
  /httrack/i,
  /libwww/i,
  /lwp-/i,
  /go-http-client/i,
  /okhttp/i,
  /mechanize/i,
  /phantomjs/i,
  /headlesschrome/i,
  /selenium/i,
  /webdriver/i,
  /puppeteer/i,
  /playwright/i,
  /urllib/i,
  /httpx/i,
  /aiohttp/i,
  /http_simple/i,
  /java\/[0-9]/i,
  /perl\/[0-9]/i,
  /ruby\/[0-9]/i,
  /node-fetch/i,
  /axios\/[0-9]/i,
  /got\/[0-9]/i,
  /superagent/i,
]

// Always allow legitimate search engine and social crawlers
const ALLOWED_CRAWLERS = [
  /googlebot/i,
  /bingbot/i,
  /slurp/i,
  /duckduckbot/i,
  /baiduspider/i,
  /yandexbot/i,
  /facebookexternalhit/i,
  /twitterbot/i,
  /linkedinbot/i,
  /pinterestbot/i,
  /applebot/i,
  /ia_archiver/i,
  /msnbot/i,
  /adsbot-google/i,
  /mediapartners-google/i,
]

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

// Server-to-server webhooks with their own secret. Make's user agent must never
// be able to cost us a lead.
const WEBHOOK_PATHS = ['/api/meta-lead']

// Signed-out visitors to any admin page are shown this page instead. It gates
// itself at the page level (src/lib/messages-auth.ts), so without a session it
// renders only the sign-in card — which is why it is safe to send people to.
const ADMIN_SIGN_IN_PATH = '/admin/messages'

/** Every /admin page except the sign-in page itself. */
function isGatedAdminPath(pathname: string): boolean {
  let path = pathname
  try {
    path = decodeURIComponent(pathname)
  } catch {
    // Malformed escape: fall back to the raw path.
  }
  path = path.toLowerCase().replace(/\/+$/, '')
  if (path === ADMIN_SIGN_IN_PATH) return false
  return path === '/admin' || path.startsWith('/admin/')
}

async function hasAdminSession(req: NextRequest): Promise<boolean> {
  // No passphrase configured: open locally for development, shut in production.
  if (!getAdminSecret()) return process.env.NODE_ENV !== 'production'
  return isValidAdminSessionCookie(req.cookies.get(ADMIN_SESSION_COOKIE)?.value)
}

export async function middleware(req: NextRequest) {
  if (WEBHOOK_PATHS.includes(req.nextUrl.pathname)) return NextResponse.next()

  // Admin pages are for the signed-in operator only. This runs before the
  // crawler allow-list below, so a spoofed crawler user agent can't walk in.
  if (isGatedAdminPath(req.nextUrl.pathname) && !(await hasAdminSession(req))) {
    const url = req.nextUrl.clone()
    url.pathname = ADMIN_SIGN_IN_PATH
    const gated = NextResponse.rewrite(url)
    Object.entries(SECURITY_HEADERS).forEach(([k, v]) => gated.headers.set(k, v))
    gated.headers.set('X-Robots-Tag', 'noindex, nofollow')
    gated.headers.set('Cache-Control', 'no-store')
    return gated
  }

  const ua = req.headers.get('user-agent') || ''

  // Always let legitimate search engine crawlers through
  if (ALLOWED_CRAWLERS.some((p) => p.test(ua))) {
    const res = NextResponse.next()
    Object.entries(SECURITY_HEADERS).forEach(([k, v]) => res.headers.set(k, v))
    return res
  }

  // Block known scraper user agents
  if (SCRAPER_PATTERNS.some((p) => p.test(ua))) {
    return new NextResponse(
      JSON.stringify({ error: 'Forbidden', message: 'Automated access is not permitted.' }),
      {
        status: 403,
        headers: {
          'Content-Type': 'application/json',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      }
    )
  }

  const res = NextResponse.next()
  Object.entries(SECURITY_HEADERS).forEach(([k, v]) => res.headers.set(k, v))
  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|.*\\.svg|.*\\.png|.*\\.ico).*)'],
}
