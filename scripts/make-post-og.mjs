#!/usr/bin/env node
/**
 * Creates a branded 1200x630 share image for every published blog post and saves it as the post's og_image_url.
 *
 *   node scripts/make-post-og.mjs            dry run: lists what would be made
 *   node scripts/make-post-og.mjs --write    renders the images and updates the posts
 *
 * Needs a Chromium based browser (Edge or Chrome) and Python with Pillow for the JPG conversion.
 * Renders one image at a time to keep CPU use low. Safe to re-run: images are overwritten.
 */
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createClient } from "@supabase/supabase-js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const WRITE = process.argv.includes("--write")
const BROWSER = process.env.CHROME_PATH || "/opt/microsoft/msedge/msedge"

function loadEnv() {
  const env = {}
  for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
    if (!line.includes("=") || line.startsWith("#")) continue
    const i = line.indexOf("=")
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, "")
  }
  return env
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

function html(post) {
  const cover = post.cover_image_url
    ? post.cover_image_url.startsWith("/")
      ? `file://${join(root, "public", post.cover_image_url)}`
      : post.cover_image_url
    : null
  const size = post.title.length <= 45 ? 72 : post.title.length <= 75 ? 60 : 50
  const textWidth = cover ? 640 : 1000
  return `<html><head><style>
@font-face{font-family:Sora;src:url(file://${root}/src/app/fonts/sora-latin.woff2);font-weight:100 800}
@font-face{font-family:Figtree;src:url(file://${root}/src/app/fonts/figtree-latin.woff2);font-weight:300 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0b0d10;font-family:Figtree,sans-serif;color:#f3f4f6;position:relative;overflow:hidden}
.glow{position:absolute;right:-140px;top:-160px;width:720px;height:720px;border-radius:50%;background:radial-gradient(circle,rgba(239,68,68,.3),rgba(239,68,68,0) 66%)}
.grid{position:absolute;inset:0;background-image:radial-gradient(circle at 1px 1px,rgba(255,255,255,.07) 1px,transparent 0);background-size:36px 36px}
.col{position:absolute;left:72px;top:60px;width:${textWidth}px;height:510px;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:16px}
.top img{height:44px}
.top b{font-family:Sora;font-weight:700;font-size:24px}
.kicker{margin-top:40px;color:#ef4444;font-weight:700;font-size:22px;letter-spacing:3px;text-transform:uppercase}
h1{font-family:Sora;font-weight:800;font-size:${size}px;line-height:1.12;letter-spacing:-1.5px;margin-top:18px}
.foot{margin-top:auto;font-size:24px;color:#9ca3af}
.foot b{color:#f3f4f6}
.cover{position:absolute;right:72px;top:100px;width:380px;height:430px;border-radius:26px;overflow:hidden;border:2px solid rgba(255,255,255,.14);box-shadow:0 0 0 10px rgba(239,68,68,.12)}
.cover img{width:100%;height:100%;object-fit:cover}
</style></head><body><div class="glow"></div><div class="grid"></div>
<div class="col">
<div class="top"><img src="file://${root}/public/assets/mylogo/mfi-mark-dark.svg"><b>Muhammad Faheem Iqbal</b></div>
<div class="kicker">${esc((post.tags && post.tags[0]) || "Article")}</div>
<h1>${esc(post.title)}</h1>
<div class="foot">Read on <b>faheem506pk.vercel.app</b></div>
</div>
${cover ? `<div class="cover"><img src="${cover}"></div>` : ""}
</body></html>`
}

const env = loadEnv()
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
const { data: posts, error } = await supabase.from("posts").select("id, slug, title, tags, cover_image_url").eq("status", "published")
if (error) throw new Error(error.message)

console.log(`${posts.length} published posts. Mode: ${WRITE ? "WRITE" : "dry run"}\n`)
const work = mkdtempSync(join(tmpdir(), "post-og-"))

for (const post of posts) {
  const out = `/assets/blog/${post.slug}/og.jpg`
  console.log(`- ${post.title}\n    -> ${out}${post.cover_image_url ? "" : " (no cover image, text only)"}`)
  if (!WRITE) continue

  const page = join(work, `${post.slug}.html`)
  const png = join(work, `${post.slug}.png`)
  writeFileSync(page, html(post))
  execFileSync(
    BROWSER,
    ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=1200,630", "--virtual-time-budget=8000", `--user-data-dir=${join(work, "profile")}`, `--screenshot=${png}`, `file://${page}`],
    { stdio: "ignore", timeout: 90000 }
  )
  mkdirSync(join(root, "public", "assets", "blog", post.slug), { recursive: true })
  execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=86,optimize=True,progressive=True)", png, join(root, "public", out)])
  const { error: updateError } = await supabase.from("posts").update({ og_image_url: out }).eq("id", post.id)
  console.log(updateError ? `    FAILED: ${updateError.message}` : "    saved")
}
