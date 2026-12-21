import { lookup } from "dns/promises"
import { isIP } from "net"

// Guards server-side fetches of a URL a person typed in (SSRF). Allows only public http(s) hosts, checks every
// address the name resolves to, follows at most 3 redirects and re-checks each hop, and caps time and size.
// Known limit: a DNS answer can change between this check and the fetch (rebinding). The size and time caps
// and the admin-only callers keep that risk low; use an egress proxy if this ever takes untrusted callers.

const MAX_REDIRECTS = 3
const MAX_BYTES = 1_000_000
const TIMEOUT_MS = 8000

function isPrivateIPv4(ip) {
  const [a, b] = ip.split(".").map(Number)
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  )
}

function isPrivateIP(ip) {
  const version = isIP(ip)
  if (version === 4) return isPrivateIPv4(ip)
  if (version === 6) {
    const v = ip.toLowerCase()
    if (v === "::" || v === "::1") return true
    if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb")) return true
    const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
    if (mapped) return isPrivateIPv4(mapped[1])
    return false
  }
  return true
}

export async function assertPublicUrl(input) {
  let url
  try {
    url = new URL(input)
  } catch {
    throw new Error("Invalid URL")
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Only http and https links are allowed")
  if (url.username || url.password) throw new Error("Links with credentials are not allowed")

  const host = url.hostname.replace(/^\[|\]$/g, "")
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal") || host.endsWith(".local")) {
    throw new Error("That address is not allowed")
  }

  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true })
  if (!addresses.length || addresses.some((a) => isPrivateIP(a.address))) throw new Error("That address is not allowed")
  return url
}

// Returns the response body as text (at most 1 MB), or throws.
export async function safeFetchText(input, init = {}) {
  let current = input
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const url = await assertPublicUrl(current)
    const res = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) })

    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location"), url).toString()
      continue
    }

    const reader = res.body?.getReader()
    if (!reader) return ""
    const chunks = []
    let size = 0
    while (size < MAX_BYTES) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
      size += value.length
    }
    reader.cancel().catch(() => {})
    return new TextDecoder().decode(Buffer.concat(chunks.map((c) => Buffer.from(c))).subarray(0, MAX_BYTES))
  }
  throw new Error("Too many redirects")
}
