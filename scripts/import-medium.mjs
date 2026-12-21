#!/usr/bin/env node
/**
 * Imports your own Medium stories (public RSS feed) into the blog as published posts.
 *
 *   node scripts/import-medium.mjs            dry run: shows what would be created, writes nothing
 *   node scripts/import-medium.mjs --write    downloads thumbnails/images and upserts into Supabase
 *
 * - Safe to re-run: a story is matched by its Medium URL and updated, never duplicated.
 * - canonical_url points to the Medium story so search engines credit the original and do not treat
 *   the copy as duplicate content. Each post ends with an "Originally published on Medium" link.
 * - Images are saved under public/assets/blog/<slug>/ so they never break if Medium changes its CDN.
 * - Uses SUPABASE_SECRET_KEY from .env.local (server side only, never printed).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createClient } from "@supabase/supabase-js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const WRITE = process.argv.includes("--write")
const FEED = "https://medium.com/feed/@faheem506pk"

function loadEnv() {
  const env = {}
  for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
    if (!line.includes("=") || line.startsWith("#")) continue
    const i = line.indexOf("=")
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, "")
  }
  return env
}

const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")

function inline(html) {
  return decode(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
        const t = text.replace(/<[^>]+>/g, "").trim()
        return t ? `[${t}](${decode(href).split("?source=")[0]})` : ""
      })
      .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => (t.replace(/<[^>]+>/g, "").trim() ? `**${t.replace(/<[^>]+>/g, "").trim()}**` : ""))
      .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => (t.replace(/<[^>]+>/g, "").trim() ? `_${t.replace(/<[^>]+>/g, "").trim()}_` : ""))
      .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, t) => `\`${t.replace(/<[^>]+>/g, "")}\``)
      .replace(/<[^>]+>/g, "")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim()
}

function toMarkdown(html) {
  html = html.replace(/<img[^>]*medium\.com\/_\/stat[^>]*>/gi, "").replace(/<!--[\s\S]*?-->/g, "")
  const out = []
  const re = /<(h[1-6]|p|pre|blockquote|ul|ol|figure|iframe)\b[^>]*>([\s\S]*?)<\/\1>|<hr\s*\/?>/gi
  let m
  while ((m = re.exec(html))) {
    const tag = (m[1] || "hr").toLowerCase()
    const inner = m[2] || ""
    if (tag === "hr") out.push("---")
    else if (/^h[1-6]$/.test(tag)) {
      const level = tag === "h1" || tag === "h2" || tag === "h3" ? "##" : "###"
      const t = inline(inner)
      if (t) out.push(`${level} ${t}`)
    } else if (tag === "p") {
      const t = inline(inner)
      if (t) out.push(t)
    } else if (tag === "pre") {
      out.push("```\n" + decode(inner.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")).replace(/\n+$/, "") + "\n```")
    } else if (tag === "blockquote") {
      const t = toMarkdown(inner)
      if (t) out.push(t.split("\n").map((l) => `> ${l}`).join("\n"))
    } else if (tag === "ul" || tag === "ol") {
      const items = [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => inline(x[1])).filter(Boolean)
      out.push(items.map((t, i) => (tag === "ol" ? `${i + 1}. ${t}` : `- ${t}`)).join("\n"))
    } else if (tag === "figure") {
      const src = inner.match(/<img\b[^>]*src="([^"]+)"/i)?.[1]
      const alt = decode(inner.match(/<img\b[^>]*alt="([^"]*)"/i)?.[1] || "")
      const cap = inline(inner.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1] || "")
      if (src) out.push(`![${alt}](${src})${cap ? `\n_${cap}_` : ""}`)
    } else if (tag === "iframe") {
      const src = inner.match(/src="([^"]+)"/i)?.[1] || m[0].match(/src="([^"]+)"/i)?.[1]
      if (src) out.push(`[Embedded content](${decode(src)})`)
    }
  }
  return out.join("\n\n").replace(/\n{3,}/g, "\n\n").trim()
}

const slugify = (t) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "")

function parseFeed(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, b]) => {
    const pick = (tag) => decode((b.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] || "").replace(/^<!\[CDATA\[|\]\]>$/g, "").trim())
    return {
      title: pick("title"),
      url: pick("link").split("?")[0],
      published: new Date(pick("pubDate")).toISOString(),
      tags: [...b.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((x) => decode(x[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim()).toLowerCase()).slice(0, 5),
      html: (b.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/)?.[1] || ""),
    }
  })
}

async function saveImage(url, slug, n) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`image ${res.status}`)
  const type = res.headers.get("content-type") || ""
  const ext = type.includes("jpeg") ? "jpg" : type.includes("gif") ? "gif" : type.includes("webp") ? "webp" : type.includes("svg") ? "svg" : "png"
  const dir = join(root, "public", "assets", "blog", slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, `${n}.${ext}`), Buffer.from(await res.arrayBuffer()))
  return `/assets/blog/${slug}/${n}.${ext}`
}

const res = await fetch(FEED, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(30000) })
if (!res.ok) throw new Error(`Medium feed ${res.status}`)
const items = parseFeed(await res.text())
console.log(`${items.length} stories in the feed. Mode: ${WRITE ? "WRITE" : "dry run"}\n`)

const env = loadEnv()
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
const { data: existing, error: readError } = await supabase.from("posts").select("id, slug, medium_url")
if (readError) throw new Error(readError.message)
const byMedium = new Map(existing.filter((p) => p.medium_url).map((p) => [p.medium_url, p]))
const usedSlugs = new Set(existing.map((p) => p.slug))

for (const item of items) {
  const known = byMedium.get(item.url)
  let slug = known?.slug || slugify(item.title)
  if (!known && usedSlugs.has(slug)) slug = `${slug}-medium`

  let md = toMarkdown(item.html)

  // Images: the first one is the thumbnail. Remove it from the body so it is not shown twice.
  const imageUrls = [...new Set([...md.matchAll(/!\[[^\]]*\]\((https:\/\/cdn-images-[^)\s]+)\)/g)].map((x) => x[1]))]
  const coverSource = imageUrls[0]
  if (coverSource) md = md.replace(new RegExp(`!\\[[^\\]]*\\]\\(${coverSource.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\)\\n?(_[^\\n]*_)?\\n*`), "")

  const firstPara = md.split("\n\n").find((p) => p && !p.startsWith("#") && !p.startsWith("!") && !p.startsWith(">") && !p.startsWith("```")) || ""
  const plain = firstPara.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "")
  const excerpt = plain.length > 190 ? plain.slice(0, 187).replace(/\s+\S*$/, "") + "..." : plain

  console.log(`- ${item.title}\n    slug: ${slug}${known ? " (update)" : " (new)"} | ${md.split(/\s+/).length} words | ${imageUrls.length} image(s) | tags: ${item.tags.join(", ") || "none"}`)
  console.log(`    excerpt: ${excerpt}`)
  if (process.argv.includes("--show")) console.log(`\n----- markdown preview -----\n${md.slice(0, 1800)}\n----- end preview -----\n`)
  if (!WRITE) continue

  let cover = null
  for (let i = 0; i < imageUrls.length; i++) {
    try {
      const local = await saveImage(imageUrls[i], slug, i === 0 ? "cover" : i)
      md = md.split(imageUrls[i]).join(local)
      if (i === 0) cover = local
    } catch (e) {
      console.log(`    image ${i} skipped: ${e.message}`)
    }
  }

  md += `\n\n---\n\n_Originally published on [Medium](${item.url})._`

  const row = {
    slug,
    title: item.title,
    excerpt,
    content: md,
    cover_image_url: cover,
    og_image_url: cover,
    tags: item.tags,
    status: "published",
    published_at: item.published,
    meta_title: item.title.length > 60 ? item.title.slice(0, 57) + "..." : item.title,
    meta_description: excerpt,
    canonical_url: item.url,
    medium_status: "published_on_medium",
    medium_url: item.url,
    medium_published_at: item.published,
  }
  const { error } = known ? await supabase.from("posts").update(row).eq("id", known.id) : await supabase.from("posts").insert([row])
  console.log(error ? `    FAILED: ${error.message}` : "    saved")
}
