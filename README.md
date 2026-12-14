# CosQueue Landing Site (`cosqueue.com`)

Static Thai/English landing page and legal pages (`/terms`, `/privacy`) for CosQueue, built with Astro and served as Cloudflare Worker static assets via Wrangler.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Astro dev server |
| `npm run build` | Build the static site to `dist/` |
| `npm run verify` | Run `astro check`, `astro build`, and `scripts/check-dist.mjs` |
| `npm run preview:worker` | Preview `dist/` locally through `wrangler dev` (tests `_headers` and clean URLs) |

## Environment variables

Create your own `.env` locally (never committed) or set these in Cloudflare build settings. All values are baked in at build time; changing one requires rebuilding.

| Variable | Purpose | Default when unset |
| --- | --- | --- |
| `PUBLIC_APP_URL` | App origin for the tour, demo shop, and "Open CosQueue" links | `https://app.cosqueue.com` |
| `PUBLIC_FACEBOOK_URL` | CosQueue Facebook Page URL | `https://www.facebook.com/` |
| `PUBLIC_INSTAGRAM_URL` | CosQueue Instagram URL | `https://www.instagram.com/` |
| `PUBLIC_DEMO_SHOP_SLUG` | Demo shop slug for the "See an example" link (same value as `VITE_DEMO_SHOP_SLUG`) | Unset (hides the example link) |

## Legal version lockstep

`LEGAL_EFFECTIVE_DATE` in `src/config/legal.ts` must stay in lockstep with `LEGAL_VERSION` (`YYYY-MM-DD`) in `cosq/Server/src/config/legal.ts` whenever Terms of Service or Privacy Policy changes materially.
