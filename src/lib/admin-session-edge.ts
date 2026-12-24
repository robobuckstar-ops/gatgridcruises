// Edge-safe check of the admin session cookie, for src/middleware.ts.
//
// The session cookie is minted and verified in src/lib/messages-auth.ts with
// Node's crypto, which the Edge runtime (where middleware runs) does not have.
// This file re-implements only the verification, with Web Crypto.
//
// Cookie format: `${exp}.${base64url(HMAC-SHA256(secret, String(exp)))}`.
// Keep this in step with createMessagesSession / isValidSessionCookie there.

/** Same cookie as MESSAGES_COOKIE in src/lib/messages-auth.ts. */
export const ADMIN_SESSION_COOKIE = 'gg_messages_session'

export function getAdminSecret(): string | null {
  const secret = process.env.MESSAGES_ADMIN_SECRET?.trim()
  return secret ? secret : null
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Compares every character, so a wrong signature can't be timed out one character at a time. */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** True only for an unexpired cookie signed with MESSAGES_ADMIN_SECRET. */
export async function isValidAdminSessionCookie(value: string | undefined): Promise<boolean> {
  const secret = getAdminSecret()
  if (!secret || !value) return false

  const [exp, sig] = value.split('.')
  if (!exp || !sig) return false
  if (!/^\d+$/.test(exp) || Number(exp) < Math.floor(Date.now() / 1000)) return false

  try {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    )
    const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(exp))
    return constantTimeEqual(sig, toBase64Url(new Uint8Array(mac)))
  } catch {
    return false
  }
}
