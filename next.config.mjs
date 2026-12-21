// Security headers for every route. HSTS is already sent by Vercel. The Content-Security-Policy here only sets
// the directives that cannot break the site (no framing, no plugins, no <base> or form hijacking). A full
// script-src policy needs nonces for the inline scripts (Google Analytics, JSON-LD) and is a separate piece of work.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  },
];

// Private areas are never indexed or cached by search engines or AI crawlers. A response header works for every
// kind of response (pages, redirects, JSON), unlike a meta tag, and it is read without needing the page body.
const noIndexHeader = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" }];

const nextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/mfiadmin/:path*", headers: noIndexHeader },
      { source: "/mfiadmin", headers: noIndexHeader },
      { source: "/admin/:path*", headers: noIndexHeader },
      { source: "/login", headers: noIndexHeader },
      { source: "/api/:path*", headers: noIndexHeader },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'jpdtqseitplvqbtdryna.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;
