import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"

// Same cap as src/middleware.js, so an action cannot outlive the admin session.
const MAX_SESSION_MS = 2 * 24 * 60 * 60 * 1000

// Server actions and route handlers are public endpoints: middleware does not guard them. Call this first in
// every one that writes data or uses the service role key. It trusts getUser() (validated with the auth
// server), never getSession(). Returns the user, or null when the caller is not a signed-in admin.
//
// This file has no "use server" on purpose, so it is not exposed as an endpoint itself.
export async function getAdminUser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anon) return null

  const store = await cookies()
  const supabase = createServerClient(url, anon, { cookies: { getAll: () => store.getAll(), setAll: () => {} } })
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const signedInAt = user.last_sign_in_at ? Date.parse(user.last_sign_in_at) : NaN
  if (!Number.isNaN(signedInAt) && Date.now() - signedInAt > MAX_SESSION_MS) return null

  return user
}

export const UNAUTHORIZED = { success: false, error: "Please sign in again." }
