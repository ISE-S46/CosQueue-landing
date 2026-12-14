# CosQueue Landing Site (`cosqueue.com`)

## What it is
CosQueue (`app.cosqueue.com`) is a costume-rental booking ("queue") tracker for small costume rental shop owners in Thailand (often one admin running chats, packing, and laundry). Today they track bookings in Google Sheets while chatting with customers on their own Facebook and Instagram pages.

## Primary goal & action
Get a shop owner (often someone the operator already contacted) to try the real app right away via the guided tour (`app.cosqueue.com/tour`).
- Primary action: **ลองจัดคิวชุดดูเลย** ("Try managing a queue")
- Reassurance line directly beneath it: **เล่นกับระบบจริงได้ทันที ไม่ต้องมีบัญชี ข้อมูลที่ลองไม่ถูกส่งไปไหน** ("Play with the real app right away. No account needed. What you try is not sent anywhere.")
- Secondary app link: **ไปที่แอป CosQueue** ("Open CosQueue")
- Optional demo shop link (only when `PUBLIC_DEMO_SHOP_SLUG` is set): **ดูตัวอย่าง** ("See an example")

## Real product truth (what CosQueue actually proves)
1. **No double booking:** overlapping shipping-to-return bookings for the same costume are rejected at the database level.
2. **Too-close bookings flagged:** cleaning-buffer warnings alert the owner when a new booking lands inside a costume's cleaning window after a return day.
3. **Shipping & return visibility:** a shop-wide monthly calendar shows shipping days, booked days, return days, and daily queue counts, plus an optional daily shipping summary email.
4. **Customers check free dates without an account:** each shop gets a public page where customers see open vs. booked dates and tap straight into the shop's own Facebook page chat (`จองกับร้านเลย`).
5. **It stays yours:** zero commission, no payments handled, customers stay in the shop's Facebook/Instagram chats, free during invite-only launch.
6. **How to start:** 3 steps — try the tour, DM CosQueue on Facebook/Instagram, we open your shop account.

## Hard constraints
- Thai default with English toggle; in-place switching preferred (same URLs `/`, `/terms`, `/privacy`, no full route jump to `/en`).
- No fake numbers, fake testimonials, time promises, competitor names, LINE, "private bookings", payments, or marketplace-reach claims.
- No runtime third-party requests (self-hosted Inter Variable + Noto Sans Thai Variable, strict CSP).
- Must also host `/terms` and `/privacy` for the main app's legal links.
