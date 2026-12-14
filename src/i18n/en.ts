import type { Copy } from "./th";

export const en = {
  siteTitle: "CosQueue — Your shop's own costume booking queue",
  skipToContent: "Skip to main content",
  nav: {
    openApp: "Open CosQueue",
    switchToTh: "ไทย",
    switchToEn: "EN",
    langLabel: "Switch language",
  },
  hero: {
    headline: "Your shop's own booking system. No commission, no middleman.",
    lead: "Built for small costume rental shops that want tighter control over queues, shipping dates, and cleaning days—while customers keep chatting and paying on your own page.",
    cta: "Try managing a queue",
    reassurance: "Play with the real app right away. No account needed. What you try is not sent anywhere.",
    shotTitle: "Shop queue workspace preview",
    shotAlt: "Preview of the CosQueue shop queue workspace showing costume availability, booked dates, and cleaning buffer warnings",
    shotCaption: "Overview preview of the shop queue workspace",
    shotCostumeA: "Character Set A · Size M",
    shotStatusBooked: "Booked Oct 18–20",
    shotCostumeB: "Character Set B · Size S",
    shotStatusBuffer: "Hits 2-day cleaning buffer",
    shotCostumeC: "Character Set C · Size L",
    shotStatusFree: "Available",
  },
  problem: {
    heading: "One admin plus a Google Sheet — one slipped queue hurts the whole rental.",
    p1: "Most small rental shops run on one person answering page chats, updating spreadsheets, packing parcels, and handling laundry. Once bookings pick up, dates get mistracked or packed too close together—leaving no room to clean or ship on time.",
    p2: "CosQueue replaces the spreadsheet with a dedicated booking queue for every costume, without moving your customers off your own page.",
  },
  features: {
    heading: "What CosQueue handles for your shop",
    noDouble: {
      title: "No double booking, enforced by the database",
      body: "Overlapping bookings for the same costume are rejected automatically—no more cross-checking rows by eye across multiple sheets.",
      shotTitle: "Automatic overlap rejection",
      shotAlt: "Preview showing CosQueue rejecting an overlapping booking for the same costume",
      shotExisting: "Existing: Oct 18–20 (Mint)",
      shotBlocked: "Oct 19–21 overlaps existing queue — blocked",
    },
    tooClose: {
      title: "Too-close bookings are flagged before you confirm",
      body: "Set each costume's cleaning buffer days. When a new booking lands inside the cleaning window of another booking, CosQueue flags it immediately.",
      shotTitle: "Cleaning-buffer warning",
      shotAlt: "Preview showing a cleaning-buffer warning when two bookings are scheduled too close together",
      shotBadge: "Inside cleaning buffer",
      shotDetail: "Previous return Oct 12 · 2-day cleaning buffer · Next booking Oct 13",
    },
    shipReturn: {
      title: "Shipping and return days visible at a glance",
      body: "See every shipment and return on one shop calendar, with an optional daily email digest listing what needs to ship today and tomorrow.",
      shotTitle: "Shop shipping & return calendar",
      shotAlt: "Preview of the CosQueue shop calendar highlighting shipping and return dates",
      shotShipToday: "Ships today: Character Set A · Fah",
      shotShipBadge: "Ship",
      shotReturnTomorrow: "Returns tomorrow: Character Set D · Beam",
      shotReturnBadge: "Return",
      shotDigest: "Optional daily shipping email (toggle in Settings)",
    },
  },
  publicShop: {
    heading: "Customers check free dates themselves",
    body: "Your shop gets a public page where customers can see open dates for every costume without creating an account—cutting down repetitive \"Is the 20th free?\" messages before they chat to book.",
    demoLink: "See an example",
    shotTitle: "Public shop availability page",
    shotAlt: "Preview of a CosQueue public shop page showing open costume dates without login",
    shotCaption: "Visitors check open dates directly from your shop link—no sign-up required",
  },
  ownership: {
    heading: "It stays yours",
    items: [
      {
        title: "No commission",
        body: "CosQueue takes zero cut from your rentals. Every baht stays with your shop.",
      },
      {
        title: "No payments handled",
        body: "Customers pay deposits and rental fees directly to you. CosQueue stays strictly a queue tracker.",
      },
      {
        title: "Customers stay in your Facebook & Instagram chats",
        body: "Keep your existing page chats, customer relationships, and booking workflow untouched.",
      },
      {
        title: "Free during the invite-only launch",
        body: "Early access is invite-only and free while we onboard our first shops closely.",
      },
    ],
  },
  start: {
    heading: "How to start",
    steps: [
      {
        title: "Try the guided tour",
        body: "Add a costume, place a test booking, and explore the real workspace with no account.",
        cta: "Try managing a queue",
      },
      {
        title: "Message us on Facebook or Instagram",
        body: "Like how it feels? Send us a DM with your shop name and the email you want to use.",
      },
      {
        title: "We open your shop account",
        body: "We send a set-password link to your email so you can start tracking your real queue right away.",
      },
    ],
  },
  footer: {
    contact: "contact@mail.cosqueue.com",
    facebook: "Facebook",
    instagram: "Instagram",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    openApp: "Open CosQueue",
    copyright: "© 2026 CosQueue",
  },
  legal: {
    termsTitle: "Terms of Service",
    privacyTitle: "Privacy Policy",
    draftNotice: "Draft — this document still contains [ ] placeholders and ⚠️ items to be filled and verified before public launch.",
    lastUpdated: "Last updated",
    versionLabel: "Version",
  },
} satisfies Copy;
