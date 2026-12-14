# CosQueue landing site - design

Date: 2026-12-14
Status: approved by the owner on 2026-12-14. Nothing is built yet.
Scope: standalone project (`cosq-landing`), not a `cosq` app version; referenced as created/completed in the main `cosq` project's V7.3 docs.

## 1. Intent and why

CosQueue (`app.cosqueue.com`, repo `D:\Important_Data\Code\cosq`) is a costume-rental booking ("queue")
tracker: one admin per shop, a public shop page, and a cross-shop marketplace at `/`. V7.2 adds
invite-only onboarding: a visitor tries the guided tour at `app.cosqueue.com/tour`, and its last screen
asks them to DM the CosQueue Facebook Page or Instagram; the operator then invites the shop.

This site lives at the bare domain `cosqueue.com`. It has two jobs:

1. **Get a shop owner to try the product.** One main action: the button **ลองจัดคิวชุดดูเลย**
   ("Try managing a queue") linking to `https://app.cosqueue.com/tour`.
2. **Host `/terms` and `/privacy`.** The V7.2 app links (`LegalFooter`, the legal acceptance dialog,
   `LoginModal`) point to `{VITE_LANDING_URL}/terms` and `/privacy`, which default to
   `https://cosqueue.com`. Real shops cannot be invited until these pages exist.

**Success:** one real shop actually running its bookings on CosQueue. The page is mostly read by an
owner the operator has already contacted, so trust and clarity matter more than reach.

## 2. Audience

- Small costume rental shop owners in Thailand, often one person running admin.
- Today they track bookings in a **Google Sheet**.
- Their customers reach them through the shop's own **Facebook / Instagram page** chats, and they
  want to keep it that way (their own chats, their own payments). Do not mention LINE.
- The owner's pain, in their words: with only one admin, bookings get mistracked or packed too close
  together, which hurts costume service quality (late shipping, no time to clean).

## 3. Message and positioning

**Headline idea:** your shop's own booking system: no commission, no middleman.

Supporting points, all true in the app today:

- **No double booking.** Overlapping bookings for the same costume are rejected by the database.
- **Too-close bookings are flagged.** The cleaning-buffer warning shows when a booking falls inside
  the costume's cleaning days.
- **Shipping and return days are visible** on the calendar; an optional daily email lists what ships
  today and tomorrow.
- **Customers see free dates themselves** on the shop's public page, so the owner answers fewer
  "ว่างวันที่ 20 ไหม?" chats. Example: link to the demo shop's public page
  (`https://app.cosqueue.com/<demo shop slug>`), not the marketplace, so the owner sees exactly what
  their customers would see.
- **It stays yours.** Customers keep talking to the shop's own page; CosQueue takes no commission and
  never handles payments. Free during the invite-only launch.

**Competitors (for positioning only; never named on the page):**

- UpDress (updress.co): a customer-facing marketplace for all rental clothes; its pitch to shops is
  marketing reach. Customers still contact shops to ask about free dates.
- Cosplay Rentaru (rentarucos.com): a cosplay-only marketplace launched 28 Nov 2026. Its site claims
  customers check free dates, book and pay inside it; shops pay a platform fee after a 0% first 3
  months. The owner observed that renting there asks the customer to log in or sign up first, which
  is friction. Not verified: whether a guest can see a costume's free dates before logging in (the
  product page renders in the browser, so a plain fetch could not tell).
- CosQueue's public shop page shows the calendar with no account at all. That is a fair supporting
  point ("customers see free dates without signing up"), stated about CosQueue only, never as a
  comparison.
- So: do **not** lead with "marketplace" or "customers can check availability" as if unique. Lead with
  "your own system, no commission, keep your own chats", with self-serve free dates as support.

## 4. Goals, non-goals, anti-goals

**Goals**

- A Thai owner understands in one screen what CosQueue is and taps the tour button.
- `/terms` and `/privacy` exist in Thai and English at the URLs the app already links to.

**Non-goals (this version)**

- SEO work, a blog, pricing tiers, feature comparison tables, sign-up or waitlist forms, any API call.
- Cloudflare Web Analytics (only after the Privacy Policy mentions it). Turnstile.
- Deploying. The site is built and runnable locally; it is not published yet.
- Pushing to any remote. Local git only.

**Anti-goals (a failure even if it works)**

- Fake testimonials, fake shop counts or invented numbers.
- A time promise ("in 2 minutes") unless the tour has been timed.
- Claims the app does not back: "private bookings" (customer names are public for current and
  upcoming bookings), payments, marketplace reach.
- Naming or attacking competitors.

## 5. Constraints

- **Stack (owner's decision):** Astro + TypeScript, static output only (no adapter, no on-demand
  rendering).
- **Hosting (owner's decision):** a Cloudflare Worker serving the built `dist/` as static assets via
  Wrangler (same pattern as the app's `Client/wrangler.jsonc`). Security headers in a `public/_headers`
  file. Prepare the config; do not deploy.
- **Git (owner's decision):** `git init` in `D:\Important_Data\Code\cosq-landing`; never add a remote
  or push.
- **Languages:** Thai is the default at `/`; English at `/en` (Astro `i18n`, `prefixDefaultLocale:
  false`, `build.format: "file"`, `trailingSlash: "never"`). Routes: `/`, `/terms`, `/privacy`, `/en`,
  `/en/terms`, `/en/privacy`. A visible language
  switch links between the matching pages. No automatic language detection. The app links to
  `/terms` and `/privacy` without a trailing slash; `build.format: "file"` with the Worker's
  `html_handling: "auto-trailing-slash"` serves those exact URLs as 200 without a trailing slash.
  The app's links have no language, so they always land on Thai; the language switch covers English
  readers.
- **Logo:** the app's logo (`TagDropIcon` + wordmark "CosQueue.", in
  `cosq/Client/src/components/brand/`). Those files are React components; copy their SVG markup into
  the site (no React dependency for a logo).
- **No third-party requests** at runtime (self-host fonts), so the CSP can stay strict.
- **Existing tooling in the folder:** Impeccable is installed for Antigravity (`.agent/`,
  `.agents/hooks.json`), Kiro (`.kiro/`) and OpenCode (`.opencode/`), with `.impeccable/`. Do not
  remove these.

## 6. Approaches considered

| Approach | Trade-off | Outcome |
| --- | --- | --- |
| Next.js static export (`output: 'export'`) on a Worker | No server, but drops Next's image optimization, middleware, redirects/headers config | Rejected for Astro |
| Next.js full via OpenNext (`@opennextjs/cloudflare`) | Every Next feature, but a server app plus cache storage for a page with no dynamic content | Rejected |
| **Astro + TypeScript, static, Worker static assets** | Static by default, zero client JS unless needed, build-time image optimization, built-in i18n routing, Markdown for legal pages. Less CV name-recognition than Next | **Chosen by owner** |

## 7. Page content (landing, both languages)

What the page contains, section by section. How it looks, where things sit and how often an action
appears are design decisions, not part of this spec.

1. **Header:** the CosQueue logo, the language switch, and the link **"ไปที่แอป CosQueue"** /
   "Open CosQueue" to `PUBLIC_APP_URL` (the marketplace, where existing owners log in and visitors can
   browse shops).
2. **Hero:** the headline (section 3), the main button **ลองจัดคิวชุดดูเลย** / "Try managing a queue"
   to the tour, the agreed line
   "เล่นกับระบบจริงได้ทันที ไม่ต้องมีบัญชี ข้อมูลที่ลองไม่ถูกส่งไปไหน" /
   "Play with the real app right away. No account needed. What you try is not sent anywhere.",
   and an image of the app.
3. **The problem:** one admin plus a Google Sheet; mistracked and too-close bookings hurt service.
4. **What CosQueue does:** the three owner points (no double booking, too-close warning,
   shipping/return visibility), each with an image of that feature.
5. **Your customers see free dates:** the public shop page, no account needed; the link "ดูตัวอย่าง" /
   "See an example" to the demo shop page, and an image of a public shop page.
6. **It stays yours:** no commission, no payments handled, customers stay in your Facebook/IG page
   chats, free during the invite-only launch.
7. **How to start:** three steps, as text: try the tour, message us on our Facebook Page or
   Instagram, we open your shop account. Step 1 links to the tour.
8. **Footer:** `contact@mail.cosqueue.com` (mailto), Facebook and Instagram links, Terms, Privacy,
   "Open CosQueue", the language switch, copyright.

The landing page has no other links or actions than the ones listed here.

**Environment variables (owner's decision: set like the app's `VITE_*` vars).** Astro is built on
Vite; its public build-time vars use the `PUBLIC_` prefix (the app's `VITE_` equivalent). Declare them
in Astro's typed `env.schema` (`envField`, `context: "client"`, `access: "public"`) so values are
validated at build time, and read them from one small module that every page uses:

| Variable | Purpose | Default when unset |
| --- | --- | --- |
| `PUBLIC_APP_URL` | App origin for the tour, demo shop and "Open CosQueue" links (set to the pre-release host to test) | `https://app.cosqueue.com` |
| `PUBLIC_FACEBOOK_URL` | CosQueue Facebook Page (does not exist yet) | `https://www.facebook.com/` |
| `PUBLIC_INSTAGRAM_URL` | CosQueue Instagram (does not exist yet) | `https://www.instagram.com/` |
| `PUBLIC_DEMO_SHOP_SLUG` | Demo shop for the "see an example" link; same value as the app's `VITE_DEMO_SHOP_SLUG` | none: when unset, hide the example link rather than link to a wrong page |

- The site is static, so values are baked in at build time; changing one means rebuilding.
- The defaults keep a fresh clone building with no `.env`. Agents never read or create `.env` files;
  the owner sets the real values locally or in the Cloudflare build settings. List the variables and
  their meaning in the project README.
- The tour link is `${PUBLIC_APP_URL}/tour`; the demo shop link is
  `${PUBLIC_APP_URL}/${PUBLIC_DEMO_SHOP_SLUG}`.

## 8. Legal pages

- Source: Notion subpages of "CosQ PRDs V7.2":
  - Terms: https://app.notion.com/p/42c4cfe7027981fd96edd28c1424eb99 (14 sections)
  - Privacy: https://app.notion.com/p/42c4cfe702798136b0f5eb08e503bbd9 (13 sections)
- Thai pages start from the Notion text, as Markdown, keeping the `[ ]` placeholders (name, address,
  dates, amounts) and the ⚠️ markers visible so the owner can find and fill them.
- **This doc overrides the Notion drafts where they are stale.** The drafts still describe a
  sign-up request form on the tour's last screen, which V7.2 replaced with Facebook/Instagram DM
  buttons (no API call) and operator-only invites. Rewrite every passage that assumes the form so it
  matches the real flow: shops ask by DM on the CosQueue Facebook Page or Instagram, the operator
  invites them, and CosQueue collects no applicant data. Known passages: Terms §2 (apply via the
  in-app form) and §7 (spam "through forms"); Privacy owner note (link under the form's submit
  button), §2 (applicant data role), §3 (the "คำขอสมัคร" row and the "unless you submit the form"
  line), §4 (the "review requests" purpose) and §7 (30-day deletion of requests). Scan the rest of
  both documents for others. Also apply V7.2 implementation plan finding F9 to the Privacy Policy:
  add `cosq:pendingEmail` (`localStorage`, 1-hour TTL during email change) to §8 and note that
  Better Auth's 7-day sessions in §7 are rolling (refreshed daily on activity). Mark each rewritten
  passage in the Markdown source with an HTML comment (`<!-- changed from Notion: reason -->`) so
  the owner can review them. The Notion pages are not updated; this repo's docs and inline comments
  record the deviation.
- Leave out the top italic draft/date/version line (`ฉบับร่าง วันที่มีผลบังคับใช้: ...`) and the
  "หมายเหตุสำหรับเจ้าของ (ลบก่อนเผยแพร่)" owner note block at the top of each draft; `src/config/legal.ts`
  is the single source of truth for the draft notice, effective date, and version.
- English pages are translations of the Thai text after these rewrites. Each English page states that
  the Thai version prevails.
- Both legal pages show a clear "draft" notice while placeholders remain.
- The "Last updated" / effective date and version string must be easy to change in one place and stay
  in lockstep with `cosq/Server/src/config/legal.ts` (`LEGAL_VERSION`, `YYYY-MM-DD`).

### Reading Notion (owner's rule)

The implementing agent does not read Notion itself. When it needs Notion content (the legal drafts,
or anything else), it starts a lightweight read-only subagent whose only job is to
fetch the named page(s) and return the content, in full and unchanged, as Markdown. The implementer
then works from what that subagent returns. The subagent must not summarize, translate or edit the
text, and it must keep the `[ ]` placeholders and ⚠️ markers exactly as they appear.

## 9. Images

- Images of the app are real screenshots (tour or public pages in production or pre-release), never
  mockups of features that do not exist. Thai UI for the Thai page, English UI for the English page if
  practical; otherwise Thai for both.
- Every image has alt text.
- **Deferred for this initial build:** keep `<figure data-shot="...">` placeholders until V7.2 Phase 4
  (`SoonStep.tsx`), demo shop polish, and the Impeccable visual design pass are ready.

## 10. Checks before calling it done

- `astro check` (type check) and `astro build` pass with no warnings.
- Every route listed in section 5 builds, and the language switch on each page links to its twin.
- All external links point to the URLs in this doc; app, social and demo-shop links come only from
  the `PUBLIC_*` variables. Build once with no env set (defaults, example link hidden) and once with
  all four set, and check the links in both builds.
- No request leaves the page to a third party at load (check in the browser network tab).
- The landing page contains every item in section 7 and nothing that section rules out.

## 11. Open items (not blocking the build, blocking publishing)

- **The funnel's last step is not built yet.** In the app repo, `Client/src/tour/SoonStep.tsx` still
  shows "ยังไม่เปิดให้สมัครร้านค้า" with only a "back to market" link; the Facebook/Instagram DM
  buttons are V7.2 Phase 4 item 9, not started. Until it ships, a visitor who finishes the tour has
  no way to reach the operator except this site's footer links. Ship V7.2 Phase 4 before publishing
  this site.

- Verify in the browser that the tour sends nothing to `api.cosqueue.com` until the visitor leaves, so
  "ข้อมูลที่ลองไม่ถูกส่งไปไหน" is true. Also try the tour on a phone.
- Fill the legal placeholders and get a lawyer to read Terms sections 4 and 9 (note: `⚠️ [24 ชั่วโมง]`
  in Terms §3 is confirmed by V7.2 Phase 2's `resetPasswordTokenExpiresIn: 60 * 60 * 24`).
- Set `PUBLIC_DEMO_SHOP_SLUG` (and the real `PUBLIC_FACEBOOK_URL` / `PUBLIC_INSTAGRAM_URL` once the
  pages exist), and check that the demo shop page looks good
  (costumes, photos, a calendar with some bookings) since owners judge the product by it.
- Deploy: create the Worker, attach `cosqueue.com`, ship.

## 12. Left to the builder

Exact copy beyond the agreed lines (Thai first, plain and warm, no jargon), component structure, how
translations are stored, and screenshot selection.

**Visual design is a separate phase, not part of this spec.** It covers layout, section order, how
often the main action repeats, colors, type, motion, dark mode, accessibility and mobile behavior,
and is done with Impeccable during implementation. The owner's only direction so far: a bit bolder
than the app, but clearly the same product (brand source: `cosq/Client/src/components/brand/` and
`cosq/Client/src/index.css`).
