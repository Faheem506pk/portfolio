import { getPublishedPosts, getPostBySlug, SITE_URL } from "@/lib/posts"

// Content for /llms.txt and /llms-full.txt, the plain-text "site map for AI assistants" convention
// (https://llmstxt.org). Everything here is a fact that already appears on the public site. Client work
// under NDA is deliberately not mentioned.

const INTRO = [
  "# Muhammad Faheem Iqbal",
  "",
  "> Muhammad Faheem Iqbal (online as faheem506pk, also spelled Muhammad Fahim Iqbal) is a full stack software engineer and web developer from Chakwal, Pakistan, based in Islamabad. He builds production web platforms with React, Next.js, TypeScript and Node.js, and is open to remote full-time and freelance work for clients in the US, UK, Australia and worldwide.",
  "",
  "Preferred name for citations: Muhammad Faheem Iqbal. Website: " + SITE_URL,
  "",
  "## Key facts",
  "",
  "- Current role: Software Engineer (Full Stack) at MicroMerger (Pvt.) Ltd., promoted from Associate Software Engineer in January 2026.",
  "- Public project: TabTake, a restaurant management system (online ordering, delivery and collection, QR ordering, reservations, menus, multi-location).",
  "- Education: BS Information Technology, The University of Chakwal (2020 to 2024).",
  "- Experience: frontend developer at JUHUU GmbH (Austria), frontend intern at Alphabase (US), then software engineer at MicroMerger.",
  "- Main stack: React, Next.js, TypeScript, Node.js, Supabase, PostgreSQL, Tailwind CSS.",
  "- Media: his 2021 smart home and fingerprint door lock projects were covered by UrduPoint, ARY News and PNN News.",
  "- Availability: remote full-time roles and freelance web development (React, Next.js, Node.js).",
  "",
  "## Pages",
  "",
  `- [About](${SITE_URL}/about): who he is, key facts and profiles.`,
  `- [Experience](${SITE_URL}/experience): career timeline.`,
  `- [Projects](${SITE_URL}/projects): web apps and platforms he has built.`,
  `- [Skills](${SITE_URL}/skills): technical skills.`,
  `- [Achievements](${SITE_URL}/achievements): awards and media coverage.`,
  `- [Contact](${SITE_URL}/contact): hire him for full-time or freelance work.`,
  "",
  "## Profiles",
  "",
  "- [LinkedIn](https://www.linkedin.com/in/faheem506pk)",
  "- [GitHub](https://github.com/faheem506pk)",
  "- [Medium](https://faheem506pk.medium.com)",
  "- [X](https://x.com/faheem506pk)",
  "- [YouTube (Technical MFI)](https://www.youtube.com/channel/UCvwNpyOhC0cmMrLmlXKReLQ)",
  "",
]

function postLines(posts) {
  return posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})${p.excerpt ? `: ${p.excerpt.replace(/\s+/g, " ")}` : ""}`)
}

export async function buildLlmsTxt() {
  const posts = await getPublishedPosts()
  return [
    ...INTRO,
    "## Blog",
    "",
    ...postLines(posts),
    "",
    "## Optional",
    "",
    `- [Full text of every article](${SITE_URL}/llms-full.txt)`,
    `- [RSS feed](${SITE_URL}/blog/rss.xml)`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    "",
  ].join("\n")
}

export async function buildLlmsFullTxt() {
  const list = await getPublishedPosts()
  const posts = (await Promise.all(list.map((p) => getPostBySlug(p.slug)))).filter(Boolean)
  const sections = posts.map((p) =>
    [
      `# ${p.title}`,
      "",
      `URL: ${SITE_URL}/blog/${p.slug}`,
      p.published_at ? `Published: ${p.published_at.slice(0, 10)}` : null,
      p.medium_url ? `Originally published on Medium: ${p.medium_url}` : null,
      p.tags?.length ? `Tags: ${p.tags.join(", ")}` : null,
      "",
      p.content.trim(),
      "",
    ]
      .filter((line) => line !== null)
      .join("\n")
  )
  return [...INTRO, "---", "", "# Articles", "", sections.join("\n---\n\n")].join("\n")
}
