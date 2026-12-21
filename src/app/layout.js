import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import LayoutWrapper from "@/components/layout-wrapper";
import { JsonLd } from "@/components/json-ld";
import { Toaster } from "@/components/ui/sonner";
import Script from "next/script";
import GAListener from "@/components/ga-listener";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";

// Sora is geometric with squared terminals — it reads engineered rather than
// decorative, which suits a page whose subject is built objects. Figtree keeps long
// prose comfortable underneath it.
// Self-hosted (SIL Open Font License) latin subsets of the same three families. They used to load through
// next/font/google, which downloads from fonts.gstatic.com at build time; a failed download made the whole
// Vercel build fail with "Can't resolve @vercel/turbopack-next/internal/font/google/font". Local files
// keep the build independent of the network. The files are variable fonts, so one file covers every weight.
const sora = localFont({
  src: "./fonts/sora-latin.woff2",
  variable: "--ff-display",
  weight: "100 800",
  display: "swap",
});

const figtree = localFont({
  src: "./fonts/figtree-latin.woff2",
  variable: "--ff-sans",
  weight: "300 900",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrainsmono-latin.woff2",
  variable: "--ff-mono",
  weight: "100 800",
  display: "swap",
});

import { createClient } from "@supabase/supabase-js";

const SITE_URL = "https://faheem506pk.vercel.app";

// Server-side client, created lazily. createClient throws when the URL is missing, and that used to crash the
// whole build on Vercel preview deployments that have no Supabase environment variables. Without them the
// site falls back to its static metadata instead of failing.
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key) : null;
}

async function getProfile() {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data } = await supabase.from("profiles").select("*").single();
    return data;
  } catch (error) {
    console.error("Error fetching profile for SEO:", error);
    return null;
  }
}

// Colors the browser UI on phones (address bar) to match the page. Matches the manifest and the app icon.
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1115" },
  ],
};

export async function generateMetadata() {
  const profile = await getProfile();

  // Fixed on purpose: the title and description are what Google and Bing show, so they carry the name plus the
  // words people search for (software engineer, web developer, freelance) instead of whatever the profile row says.
  const title = "Muhammad Faheem Iqbal | Software Engineer & Web Developer";

  const description =
    "Muhammad Faheem Iqbal is a full stack software engineer and web developer (React, Next.js, Node.js), open to remote freelance and full-time work worldwide.";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: "%s | Muhammad Faheem Iqbal",
    },
    description: description,
    keywords: [
      profile?.name || "Muhammad Faheem Iqbal",
      "Faheem Iqbal",
      "Muhammad Fahim Iqbal",
      "Faheem Awan",
      "faheem506pk",
      "freelance React developer",
      "freelance Next.js developer",
      "freelance web developer",
      "hire React developer",
      "hire Next.js developer",
      "remote software engineer",
      "remote full stack developer",
      "React developer for hire USA",
      "Next.js developer for hire UK",
      "web developer for hire Australia",
      "full stack developer for hire",
      "TypeScript developer",
      "Node.js developer",
      "software engineer portfolio",
      "Faheem Iqbal portfolio",
      "frontend developer",
      "full stack developer",
    ],
    authors: [{ name: profile?.name || "Muhammad Faheem Iqbal", url: SITE_URL }],
    creator: profile?.name || "Muhammad Faheem Iqbal",
    publisher: profile?.name || "Muhammad Faheem Iqbal",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: SITE_URL,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_URL,
      siteName: "Muhammad Faheem Iqbal | Portfolio",
      title: title,
      description: description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: description,
      images: [DEFAULT_OG_IMAGE.url],
      creator: "@faheem506pk",
    },
    icons: {
      icon: [
        { url: "/assets/mylogo/mfi-icon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
      ],
    },
    manifest: "/manifest.json",
    category: "technology",
    verification: {
      google: "qbMsQzOQKZKjywbEcIagz9r8ciijbgo3W4MuxJDI-uo",
    },
  };
}

export default async function RootLayout({ children }) {
  const profile = await getProfile();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd profile={profile} />
      </head>
      <body className={`${sora.variable} ${figtree.variable} ${jetbrainsMono.variable} antialiased body min-h-screen flex flex-col`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <LayoutWrapper>{children}</LayoutWrapper>
          <Toaster />
          <GAListener />
          <Script src="https://www.googletagmanager.com/gtag/js?id=G-GEP8VCBFXE" strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-GEP8VCBFXE');
              `}
          </Script>
        </ThemeProvider>
      </body>
    </html>
  );
}
