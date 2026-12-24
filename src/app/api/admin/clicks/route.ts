import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedMessagesRequest } from '@/lib/messages-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// This would come from the database in production
// For MVP, we just return a stub
export async function GET(request: NextRequest) {
  // Admin data: signed-in operator only, same session as the admin pages.
  if (!isAuthorizedMessagesRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({
    message: 'Affiliate click tracking will be available once Supabase is connected.',
    total_clicks: 0,
    by_provider: {},
  })
}
