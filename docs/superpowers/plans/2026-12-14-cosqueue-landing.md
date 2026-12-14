# CosQueue Landing Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static Thai/English site for `cosqueue.com` with the landing page content and the `/terms` and `/privacy` pages, built and checked locally, not deployed.

**Architecture:** Astro static build (`build.format: 'file'`) served by a Cloudflare Worker as static assets via Wrangler. Copy lives in two typed TS modules (Thai is the source shape, English must match it). Links are built from four `PUBLIC_*` build-time env vars. A small Node script checks the built `dist/` after each build.

**Tech Stack:** Astro (latest, strict TS preset), TypeScript, Wrangler, `@fontsource-variable/inter` + `@fontsource-variable/noto-sans-thai`, Node's built-in `assert`.

**Spec:** `docs/superpowers/specs/2026-12-14-cosqueue-landing-design.md` (read it first; section numbers below refer to it).

## Global Constraints

- Work only in `D:\Important_Data\Code\cosq-landing`. `git init` locally; **never add a remote or push**.
- **Never read, print or create `.env` files.** Builds must pass with no env set.
- **Do not touch** `.agent/`, `.agents/`, `.kiro/`, `.opencode/`, `.impeccable/`.
- **No visual design work.** Plain, readable, unstyled-but-tidy markup is the target; layout, colors, type and motion are a later Impeccable phase (spec §12).
- Agreed strings, exact: button `ลองจัดคิวชุดดูเลย` / `Try managing a queue`; line under it `เล่นกับระบบจริงได้ทันที ไม่ต้องมีบัญชี ข้อมูลที่ลองไม่ถูกส่งไปไหน` / `Play with the real app right away. No account needed. What you try is not sent anywhere.`; app link `ไปที่แอป CosQueue` / `Open CosQueue`; demo link `ดูตัวอย่าง` / `See an example`.
- Copy rules (spec §4): no fake numbers or testimonials, no time promises, no competitor names, no LINE, no "private bookings", no payments or marketplace-reach claims.
- No runtime request to any third-party origin (fonts self-hosted, no CDN, no analytics).
- Commit after each task with a short imperative message.

## Before Task 1: read the current docs (Context7)

Do this before writing any config or code. Library APIs change and your training data may be out of
date; do not rely on memory or on the examples in this plan.

Use the Context7 MCP server (`resolve-library-id`, then `query-docs`) to look up the current docs for
everything this plan uses, and work from what it returns:

| Library | Context7 ID (confirm with `resolve-library-id`) | Look up |
| --- | --- | --- |
| Astro | `/withastro/docs` | `create astro` flags; `build.format`; `i18n` routing and `getRelativeLocaleUrl`; `env.schema` / `envField` and `astro:env/client`; importing Markdown; `<Image />` from `astro:assets`; `astro check` |
| Cloudflare Workers static assets / Wrangler | `/cloudflare/cloudflare-docs` | `wrangler.jsonc` `assets` options (`directory`, `html_handling`, `not_found_handling`); the `_headers` file format; `wrangler dev` for static assets |
| Fontsource | resolve `fontsource` | importing `@fontsource-variable/inter` and `@fontsource-variable/noto-sans-thai` in Astro |

- If the docs contradict a setting or name in this plan, follow the docs, and note the difference in
  the task's commit message and the final report.
- Query again whenever a task uses an API you have not looked up yet.
- If Context7 is unavailable or has no match, say so in the final report and name what you could not
  check; do not silently guess.

## Review Focus

1. `/terms` and `/privacy` requested **without** a trailing slash (how the app links) must return 200, not 404. Pinned in Task 7.
2. `PUBLIC_DEMO_SHOP_SLUG` unset: the "See an example" link must be absent, not a link to `${app}/undefined` or `${app}/`. Pinned in Task 2/8.
3. `PUBLIC_APP_URL` set with a trailing slash (`https://demo.cosqueue.com/`): links must not contain `//tour`. Pinned in Task 2/8.
4. The language switch on a legal page must go to the twin legal page, not the other language's home. Pinned in Task 8.
5. Thai text must render: `<meta charset="utf-8">`, `lang="th"` on Thai pages and `lang="en"` on English pages, Thai-capable self-hosted font. Pinned in Task 8.

---

### Task 1: Scaffold, git, ignore rules

**Files:** Create: Astro minimal project files, `.gitignore`. Keep: existing `docs/`.

- [ ] **Step 1:** `npm create astro@latest . -- --template minimal --install --no-git --yes`. If it refuses the non-empty folder, scaffold into `C:\Users\Main\AppData\Local\Temp\opencode\astro-scaffold` and move the files in (do not overwrite `docs/` or the dot-folders above).
- [ ] **Step 2:** `.gitignore` contains: `node_modules/`, `dist/`, `.astro/`, `.wrangler/`, `.env`, `.env.*`, `.impeccable/config.local.json`.
- [ ] **Step 3:** `npm run build` → Expected: exits 0, `dist/index.html` exists.
- [ ] **Step 4:** `git init`, `git add -A`, `git commit -m "Scaffold Astro site"`. Verify `git remote -v` prints nothing.

### Task 2: Config, env vars, link builder, dist check script

**Files:** Modify: `astro.config.mjs`. Create: `src/lib/links.ts`, `scripts/check-dist.mjs`, `README.md`. Modify: `package.json` scripts.

**Interfaces – Produces:**
- `appUrl(path?: string): string` — joins `PUBLIC_APP_URL` (trailing slashes stripped) and `path` (leading slashes stripped).
- `tourUrl: string` = `appUrl("/tour")`; `demoShopUrl: string | null` = `null` when `PUBLIC_DEMO_SHOP_SLUG` is unset or empty/whitespace after trimming, else `appUrl("/" + encodeURIComponent(slug.trim().replace(/^\/+/, "")))`; `facebookUrl: string`; `instagramUrl: string`.
- npm scripts: `check:dist` (runs `node scripts/check-dist.mjs`), `verify` (`astro check && astro build && npm run check:dist`).

- [ ] **Step 1:** `astro.config.mjs`: `site: "https://cosqueue.com"`, `build: { format: "file" }`, `trailingSlash: "never"`, `i18n: { locales: ["th", "en"], defaultLocale: "th", routing: { prefixDefaultLocale: false } }`, and `env.schema` with `envField.string({ context: "client", access: "public", ... })` for `PUBLIC_APP_URL` (default `https://app.cosqueue.com`), `PUBLIC_FACEBOOK_URL` (default `https://www.facebook.com/`), `PUBLIC_INSTAGRAM_URL` (default `https://www.instagram.com/`), `PUBLIC_DEMO_SHOP_SLUG` (`optional: true`, no default). URL vars use `url: true`.
- [ ] **Step 2:** `src/lib/links.ts` with the exports above, reading from `astro:env/client`. No other file builds app/social URLs.
- [ ] **Step 3:** `scripts/check-dist.mjs` (Node `assert`, reads `dist/`, reads the same env vars with the same defaults). This task adds only: assert `dist/index.html` exists. Later tasks extend it.
- [ ] **Step 4:** `README.md`: what the site is, `npm run dev` / `npm run verify`, the env table from spec §7 (variable, purpose, default), and a note that `src/config/legal.ts` (`LEGAL_EFFECTIVE_DATE`) must stay in lockstep with `cosq/Server/src/config/legal.ts` (`LEGAL_VERSION`). State that `.env` is the owner's to create.
- [ ] **Step 5:** `npm run verify` → exits 0. Commit `Add config, env vars and dist check`.

### Task 3: Copy modules, base layout, header, footer, language switch

**Files:** Create: `src/i18n/th.ts`, `src/i18n/en.ts`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/LangSwitch.astro`, `src/components/Logo.astro`.

**Interfaces – Produces:**
- `th` (exported `const`, the copy shape) and `en` (`export const en = { ... } satisfies typeof th` — the build fails if a key is missing).
- `Base.astro` props: `{ lang: "th" | "en"; title: string; twinPath: string }`. Renders `<html lang={lang}>`, `<meta charset="utf-8">`, viewport meta, Header, `<slot />`, Footer. Imports both fonts once.
- `LangSwitch.astro` props: `{ lang: "th" | "en"; twinPath: string }` — links TH and EN; `twinPath` is the other language's URL of the same page (from `getRelativeLocaleUrl`).

- [ ] **Step 1:** `Logo.astro`: inline SVG copied from `D:\Important_Data\Code\cosq\Client\src\components\brand\TagDropIcon.tsx` plus the text `CosQueue.` (read only; do not modify the cosq repo).
- [ ] **Step 2:** Header = Logo, LangSwitch, "Open CosQueue" link (`appUrl()`). Footer = `mailto:contact@mail.cosqueue.com`, Facebook, Instagram, Terms, Privacy (locale-correct paths), "Open CosQueue", LangSwitch, `© 2026 CosQueue`. Nothing else (spec §7 last line).
- [ ] **Step 3:** Extend `check-dist.mjs`: for every built page, assert `charset="utf-8"`, the `lang` attribute, and no `src=`/`href=` to `http(s)://` other than `PUBLIC_APP_URL`, the two social URLs, and `mailto:`.
- [ ] **Step 4:** `npm run verify` → exits 0. Commit `Add layout, header, footer and copy modules`.

### Task 4: Landing page content (TH + EN)

**Files:** Create: `src/pages/index.astro`, `src/pages/en/index.astro`, `src/components/Landing.astro` (props `{ lang; t: typeof th }`). Modify: `src/i18n/th.ts`, `src/i18n/en.ts`.

- [ ] **Step 1:** `Landing.astro` renders spec §7 items 2–7 in order, using the agreed strings verbatim and short plain copy for the rest (spec §3 points). Images are placeholders for now: `<figure>` with `data-shot="hero|no-double|too-close|ship-return|public-shop"` and alt text. "See an example" renders only when `demoShopUrl !== null`. "How to start" step 1 links to `tourUrl`; steps 2 and 3 are text only.
- [ ] **Step 2:** Extend `check-dist.mjs` for `index.html` and `en.html`: exactly the agreed button text; at least one `href` equal to `tourUrl` and none containing `//tour`; demo link present iff non-empty slug set (and none containing `//` after origin); the page contains no `href` outside the allowed set from Task 3 plus `/terms`, `/privacy`, `/en/terms`, `/en/privacy`, `/`, `/en`.
- [ ] **Step 3:** `npm run verify` → exits 0. Commit `Add landing page content`.

### Task 5: Real screenshots (deferred)

> **Deferred until V7.2 Phase 4 (`SoonStep.tsx`), demo shop polish, and the Impeccable visual design pass are ready.** Keep the `<figure data-shot="...">` placeholders from Task 4 for this build and note "screenshots deferred" in the final report.

**Files (when executed later):** Create: `src/assets/shots/{th,en}/{hero,no-double,too-close,ship-return,public-shop}.png`. Modify: `Landing.astro`.

- [ ] **Step 1:** Capture each shot from the real app (`https://app.cosqueue.com/tour` for admin views, the demo shop page for `public-shop`), Thai UI for `th/`, English for `en/`.
- [ ] **Step 2:** Replace placeholders with Astro `<Image />` from `astro:assets`, keeping the alt text.
- [ ] **Step 3:** `npm run verify` → exits 0. Commit `Add app screenshots`.

### Task 6: Legal pages (TH from Notion with rewrites, EN translation)

**Files:** Create: `src/content/legal/th/{terms,privacy}.md`, `src/content/legal/en/{terms,privacy}.md`, `src/config/legal.ts`, `src/components/LegalPage.astro`, `src/pages/{terms,privacy}.astro`, `src/pages/en/{terms,privacy}.astro`.

**Interfaces – Produces:** `src/config/legal.ts` exports `LEGAL_EFFECTIVE_DATE = "YYYY-MM-DD"` (placeholder string, owner fills; comment that it must stay in lockstep with `cosq/Server/src/config/legal.ts`'s `LEGAL_VERSION`) and `LEGAL_IS_DRAFT = true`.

- [ ] **Step 1:** A lightweight read-only subagent (spec §8) fetches both Notion pages from spec §8; save its returned Markdown to the Thai files verbatim.
- [ ] **Step 2:** In the Thai files: delete both the top italic `ฉบับร่าง วันที่มีผลบังคับใช้: ...` line and the "หมายเหตุสำหรับเจ้าของ (ลบก่อนเผยแพร่)" block; rewrite every passage that assumes the in-app sign-up form (spec §8 lists the known ones; search both files for `แบบฟอร์ม` and `คำขอสมัคร` for others) to the DM-plus-invite flow; apply V7.2 finding F9 to the Privacy Policy (add `cosq:pendingEmail` 1-hour TTL in §8 and note rolling 7-day sessions in §7); precede each rewrite with `<!-- changed from Notion: <reason> -->`. Keep every `[ ]` and ⚠️.
- [ ] **Step 3:** Translate the edited Thai files to English, same section numbers, same placeholders, same change comments; first line of each English page states the Thai version prevails.
- [ ] **Step 4:** `LegalPage.astro` renders: draft notice when `LEGAL_IS_DRAFT`, title, `"Last updated: {LEGAL_EFFECTIVE_DATE}"` and version `{LEGAL_EFFECTIVE_DATE}` (matching `LEGAL_VERSION`), the Markdown content. Pages pass the correct `twinPath`.
- [ ] **Step 5:** Extend `check-dist.mjs`: `terms.html`, `privacy.html`, `en/terms.html`, `en/privacy.html` exist; Thai ones contain no `คำขอสมัคร` or `แบบฟอร์ม`; each contains the draft notice; the LangSwitch on each links to its twin (Review Focus 4).
- [ ] **Step 6:** `npm run verify` → exits 0. Commit `Add terms and privacy pages`.

### Task 7: Worker config and headers

**Files:** Create: `wrangler.jsonc`, `public/_headers`. Modify: `package.json` (devDependency `wrangler`, script `preview:worker` = `wrangler dev`).

- [ ] **Step 1:** `wrangler.jsonc`: `name: "cosqueue-landing"`, today's `compatibility_date`, `assets: { directory: "./dist", html_handling: "auto-trailing-slash", not_found_handling: "none" }`. No `main`, no routes, no custom domain.
- [ ] **Step 2:** `public/_headers` for `/*`: carry over `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` from `D:\Important_Data\Code\cosq\Client\public\_headers`, plus a strict landing-only CSP (`default-src 'self'`; `img-src 'self' data:`; `style-src 'self' 'unsafe-inline'` only if Astro's output needs it; `script-src 'self'`; `object-src 'none'`; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'none'`).
- [ ] **Step 3:** `npm run build`, then `npm run preview:worker`; in another shell request `/`, `/terms`, `/privacy`, `/en`, `/en/terms`, `/en/privacy` → each 200 (or a redirect ending in 200), never 404 (Review Focus 1). Response has the CSP header.
- [ ] **Step 4:** Do **not** run `wrangler deploy`. Commit `Add Worker config and security headers`.

### Task 8: Final verification

- [ ] **Step 1:** With no env set (and with `PUBLIC_DEMO_SHOP_SLUG=""`): `npm run verify` → exits 0; demo link absent.
- [ ] **Step 2:** With env set inline for one command only (`PUBLIC_APP_URL=https://demo.cosqueue.com/`, `PUBLIC_DEMO_SHOP_SLUG=/demo-shop`, both social URLs set to test values): `npm run verify` → exits 0; links use the trailing-slash-stripped origin, demo link present without `//demo-shop` (Review Focus 2, 3).
- [ ] **Step 3:** Open the built site in a browser if available: network tab shows no third-party requests; Thai renders in the Thai font (Review Focus 5).
- [ ] **Step 4:** Report: what passed, which tasks were skipped (e.g. screenshots), the list of `<!-- changed from Notion -->` passages, and that nothing was deployed or pushed. Commit any final fixes.
