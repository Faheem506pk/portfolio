import Link from "next/link"

import { PageWrapper } from "@/components/page-wrapper"

const SITE_URL = "https://faheem506pk.vercel.app"
const PAGE_URL = `${SITE_URL}/about`

const DESCRIPTION =
  "Muhammad Faheem Iqbal (faheem506pk) is a Pakistani full stack software engineer based in Islamabad. He builds production web platforms with React, Next.js and TypeScript."

export const metadata = {
  title: "About Muhammad Faheem Iqbal",
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "profile",
    url: PAGE_URL,
    title: "About Muhammad Faheem Iqbal",
    description: DESCRIPTION,
  },
}

// Every value below is shown on the page as well. Google ignores structured data that the page does not display.
const FACTS = [
  { label: "Full name", value: "Muhammad Faheem Iqbal" },
  { label: "Also known as", value: "Faheem Iqbal, Muhammad Faheem, Faheem Awan, Muhammad Fahim Iqbal, Fahim, faheem506pk" },
  { label: "From", value: "Chakwal, Punjab, Pakistan" },
  { label: "Profession", value: "Software Engineer (Full Stack)" },
  { label: "Employer", value: "MicroMerger (Pvt.) Ltd." },
  { label: "Based in", value: "Islamabad, Pakistan" },
  { label: "Education", value: "BS Information Technology, The University of Chakwal (2020 to 2024)" },
  { label: "Main tools", value: "React, Next.js, TypeScript, Node.js, Supabase, Tailwind CSS" },
]

const SAME_AS = [
  "https://www.linkedin.com/in/faheem506pk",
  "https://github.com/faheem506pk",
  "https://faheem506pk.medium.com",
  "https://x.com/faheem506pk",
  "https://www.instagram.com/faheem506pk/",
  "https://www.youtube.com/channel/UCvwNpyOhC0cmMrLmlXKReLQ",
]

const PROFILE_LINKS = [
  { label: "LinkedIn", href: SAME_AS[0] },
  { label: "GitHub", href: SAME_AS[1] },
  { label: "Medium", href: SAME_AS[2] },
  { label: "X", href: SAME_AS[3] },
  { label: "Instagram", href: SAME_AS[4] },
  { label: "YouTube (Technical MFI)", href: SAME_AS[5] },
]

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${PAGE_URL}#profilepage`,
  url: PAGE_URL,
  name: "About Muhammad Faheem Iqbal",
  mainEntity: {
    "@type": "Person",
    // Same id as the site-wide Person in components/json-ld.jsx, so both describe one entity.
    "@id": `${SITE_URL}/#person`,
    name: "Muhammad Faheem Iqbal",
    alternateName: ["Faheem Iqbal", "Muhammad Faheem", "Faheem Awan", "Muhammad Fahim Iqbal", "Fahim", "faheem506pk"],
    url: SITE_URL,
    mainEntityOfPage: PAGE_URL,
    description: DESCRIPTION,
    jobTitle: "Software Engineer (Full Stack)",
    worksFor: { "@type": "Organization", name: "MicroMerger (Pvt.) Ltd." },
    homeLocation: {
      "@type": "Place",
      name: "Islamabad, Pakistan",
    },
    alumniOf: { "@type": "CollegeOrUniversity", name: "The University of Chakwal" },
    knowsAbout: ["React", "Next.js", "TypeScript", "Node.js", "Supabase", "Tailwind CSS"],
    sameAs: SAME_AS,
  },
}

export default function AboutPage() {
  return (
    <PageWrapper title="About">
      <script
        type="application/ld+json"
        // Escape "<" so the JSON can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="prose dark:prose-invert max-w-3xl space-y-4">
        <p className="text-xl text-muted-foreground">
          Muhammad Faheem Iqbal, who goes online as faheem506pk, is a Pakistani full stack software
          engineer from Chakwal, Punjab, now based in Islamabad. His name is also spelled Muhammad
          Fahim Iqbal, and he is sometimes called Faheem Awan. He works at MicroMerger (Pvt.) Ltd., where he builds
          TabTake, a restaurant management system covering online ordering, delivery and
          collection, QR ordering, reservations, menus and multi-location support.
        </p>
        <p>
          He completed a BS in Information Technology at The University of Chakwal in 2024. He
          joined MicroMerger in February 2025 as an Associate Software Engineer and was promoted
          to Software Engineer (Full Stack) in January 2026.
        </p>
        <p>
          In 2021 he built a fingerprint door lock and a voice-controlled home automation system
          using Amazon Alexa and an ESP8266. The projects were covered by UrduPoint, ARY News and
          PNN News. He also runs the YouTube channel Technical MFI.
        </p>
      </div>

      <section aria-labelledby="facts" className="mt-10 max-w-3xl">
        <h2 id="facts" className="font-display text-2xl font-bold text-foreground">
          Key facts
        </h2>
        <dl className="mt-4 divide-y divide-border/60 rounded-lg border border-border/60">
          {FACTS.map(({ label, value }) => (
            <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
              <dd className="text-sm text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="elsewhere" className="mt-10 max-w-3xl">
        <h2 id="elsewhere" className="font-display text-2xl font-bold text-foreground">
          Find Muhammad Faheem Iqbal elsewhere
        </h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {PROFILE_LINKS.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="me noreferrer"
                className="inline-flex rounded-full border border-border/60 px-4 py-2 text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted-foreground">
          See his <Link className="text-primary underline underline-offset-4" href="/projects">projects</Link>,{" "}
          <Link className="text-primary underline underline-offset-4" href="/experience">experience</Link> or{" "}
          <Link className="text-primary underline underline-offset-4" href="/contact">get in touch</Link>.
        </p>
      </section>
    </PageWrapper>
  )
}
