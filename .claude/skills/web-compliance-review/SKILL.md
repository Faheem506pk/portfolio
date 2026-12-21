---
name: web-compliance-review
description: Review a site against WCAG 2.2 (accessibility), ISO 27001 Annex A aligned security controls, and backend security (SQL, RLS, API routes, server actions, brute force and abuse). Also rates UX and UI. Use when asked to audit, rate or "check compliance" of the portfolio or any Next.js and Supabase site.
---

# Web compliance review (WCAG 2.2, ISO 27001, backend and API security)

Run read-only. Collect evidence for every claim (command, header, selector, file and line). Never claim a standard is "followed" without saying what was and was not tested.

## Honest framing (say this in every report)
- **WCAG 2.2** is a testable standard. Target level AA. Automated checks find about a third of issues; a pass needs keyboard and screen reader testing. Say "partially conformant" unless a full manual audit was done.
- **ISO 27001** is a certification of an organisation's security management system (ISMS), audited by an accredited body. A website cannot "be ISO 27001 compliant". Report **alignment with Annex A controls** only, and never publish a compliance claim or badge.

## 1. WCAG 2.2 AA checks
Automated (run in the browser on the live URL, at 375px and desktop):
- `lang` on `<html>`, one `<h1>`, heading order, landmarks (`header`, `nav`, `main`, `footer`).
- Every `<img>` has `alt`; every control has an accessible name; every input has a label.
- Colour contrast: 4.5:1 normal text, 3:1 large text and UI components (1.4.3, 1.4.11).
- No horizontal scroll at 320px, zoom not blocked (1.4.4, 1.4.10).
- `prefers-reduced-motion` respected (2.3.3, and 2.2.2 for moving content).

Manual (cannot be skipped for a pass):
- **2.4.1** skip link to main content, first focusable element.
- **2.4.7 / 2.4.11 / 2.4.13** focus visible, and not hidden behind a sticky header.
- **2.5.8** target size at least 24x24 CSS px (inline links inside a sentence are exempt; nav and standalone links are not).
- **2.5.7** every drag action has a click alternative. **3.2.6** help in the same place on every page. **3.3.7** no re-entering data. **3.3.8** login without a cognitive test (allow password managers and paste).
- Full keyboard run: Tab order, no traps, menus and dialogs close with Esc, focus returns.
- One screen reader pass (NVDA, VoiceOver) on home, a form and a dialog.

## 2. ISO 27001 Annex A alignment (website scope)
Map findings to controls. Useful ones:
- **A.5.15 / A.8.2-8.5** access control, privileged access, authentication: admin routes guarded on the server, least privilege, MFA, session limits.
- **A.8.15 / A.8.16** logging and monitoring: failed logins and admin writes are recorded.
- **A.8.24 / A.8.20-8.21** cryptography and network security: HTTPS and HSTS, TLS, secrets only in server env vars.
- **A.8.25-8.28** secure development: input validation, no injection, dependency audit (`npm audit --omit=dev`), code review.
- **A.8.9 / A.8.32** configuration and change management: security headers, migrations in git.
- **A.5.34 / A.8.11** privacy and data minimisation: no phone or personal email in public markup.
- Policy controls (A.5.1, A.5.24 incident response, A.5.30 continuity, backups) are organisational. Mark as "not evidenced in the repo".

## 3. Backend, SQL and API security
Read `src/app/api/**`, `src/actions/**`, `src/middleware.js`, `supabase/migrations/**`.
- **Server actions** (`"use server"`): every export is a public POST endpoint. Each one must verify the user (`supabase.auth.getUser()`) AND authorisation (admin role) before doing anything, especially when it uses the service role key. Middleware does NOT protect actions or `/api` routes.
- **API routes**: auth on every admin route, schema validation (zod) on body and query, length caps on strings, allow-lists for enum values, consistent errors with no internals leaked.
- **SQL and RLS**: RLS enabled on every table; policies are role-based (`has_role` or an admin allow-list), never `to authenticated using (true)` when sign-up is open; `security definer` functions set `search_path` and check the caller; no string-built SQL; no `rpc` that takes raw SQL.
- **Open sign-up**: confirm "Allow new users to sign up" is OFF in Supabase Auth. If it is ON, any "authenticated" policy is open to the world.
- **SSRF**: a server fetch of a user-supplied URL needs an allow-list (https only, block private IP ranges and metadata addresses, timeout, size cap, no redirects to private hosts).
- **Brute force and abuse**: login rate limit and lockout (Supabase limits per IP by default but is not a lockout), CAPTCHA (Turnstile) on login and contact forms, MFA on the admin account, rate limit on every public write route (likes, tracking, contact), idempotency, request size caps.
- **Secrets**: service role key only in server modules, never `NEXT_PUBLIC_`; no keys or credential files committed (check `git ls-files` for `*.json` key files); `.env*` ignored.
- **Headers**: HSTS, `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors` (or `X-Frame-Options`). Check with `curl -sI`.
- **Dependencies**: `npm audit --omit=dev`, outdated majors.

## 4. UX and UI rating
Score each out of 10 with one line of evidence: first impression and hierarchy, navigation, content clarity, calls to action, mobile layout, consistency, performance feel, trust signals, accessibility feel. Name the top three fixes.

## Report format
1. Scorecard table: WCAG 2.2 AA, ISO 27001 alignment, Backend security, UX, UI (score /10 and one-word status).
2. Findings, highest severity first: **ID, severity (High/Medium/Low), where (file:line or URL), what, how to exploit or reproduce, fix**.
3. What was NOT tested (be explicit).
4. Never run attacks against production, never delete or write data to prove a point. Reason from the code.
