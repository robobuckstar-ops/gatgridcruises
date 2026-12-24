// Everything under /admin is for the signed-in operator only.
//
// src/middleware.ts turns signed-out requests away first. This layout repeats
// the check on the server, so the pages stay shut even if the middleware
// matcher is ever changed. It is the same session as the Messages inbox — see
// src/lib/messages-auth.ts.

import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import MessagesLogin from '@/components/admin/messages-login'
import { MESSAGES_COOKIE, getMessagesSecret, isValidSessionCookie } from '@/lib/messages-auth'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (getMessagesSecret() === null) {
    // No passphrase set, so there is nothing to sign in against. Locally that
    // means "just show the page"; in production the admin stays shut until the
    // variable exists, rather than opening to anyone.
    if (process.env.NODE_ENV !== 'production') return <>{children}</>

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center">
          <h1 className="font-display text-lg font-bold text-navy-900">Admin sign-in is not set up yet</h1>
          <p className="mt-2 text-sm text-slate-600">
            Add a <code className="rounded bg-slate-100 px-1">MESSAGES_ADMIN_SECRET</code>{' '}
            environment variable in Vercel and redeploy — that passphrase is what opens the admin pages.
          </p>
        </div>
      </div>
    )
  }

  const session = (await cookies()).get(MESSAGES_COOKIE)?.value
  if (!isValidSessionCookie(session)) return <MessagesLogin />

  return <>{children}</>
}
