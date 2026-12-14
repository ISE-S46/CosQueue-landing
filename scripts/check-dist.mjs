import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const distDir = resolve("dist");

const appOrigin = (process.env.PUBLIC_APP_URL || "https://app.cosqueue.com").replace(/\/+$/, "");
const facebookUrl = process.env.PUBLIC_FACEBOOK_URL || "https://www.facebook.com/";
const instagramUrl = process.env.PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/";
const rawSlug = process.env.PUBLIC_DEMO_SHOP_SLUG ?? "";
const cleanSlug = rawSlug.trim().replace(/^\/+/, "");
const demoShopUrl = cleanSlug ? `${appOrigin}/${encodeURIComponent(cleanSlug)}` : null;
const tourUrl = `${appOrigin}/tour`;

const pages = [
  { file: "index.html", lang: "th", twin: "/en", kind: "landing" },
  { file: "en.html", lang: "en", twin: "/", kind: "landing" },
  { file: "terms.html", lang: "th", twin: "/en/terms", kind: "legal" },
  { file: "privacy.html", lang: "th", twin: "/en/privacy", kind: "legal" },
  { file: "en/terms.html", lang: "en", twin: "/terms", kind: "legal" },
  { file: "en/privacy.html", lang: "en", twin: "/privacy", kind: "legal" },
];

const allowedInternalHrefs = new Set([
  "#main-content",
  "/",
  "/en",
  "/terms",
  "/privacy",
  "/en/terms",
  "/en/privacy",
  "/favicon.svg",
]);

const allowedExternalHrefs = new Set([
  appOrigin,
  tourUrl,
  facebookUrl,
  instagramUrl,
  "mailto:contact@mail.cosqueue.com",
  ...(demoShopUrl ? [demoShopUrl] : []),
]);

function extractAttrValues(html, attr) {
  const regex = new RegExp(`\\b${attr}="([^"]+)"`, "g");
  return [...html.matchAll(regex)].map((m) => m[1]);
}

for (const page of pages) {
  const fullPath = resolve(distDir, page.file);
  assert.ok(existsSync(fullPath), `${page.file} must exist`);

  const html = readFileSync(fullPath, "utf8");

  // Review Focus 5: charset + lang
  assert.match(html, /<meta charset="utf-8"/i, `${page.file} missing utf-8 charset`);
  assert.match(
    html,
    new RegExp(`<html\\b[^>]*\\blang="${page.lang}"`),
    `${page.file} must have lang="${page.lang}"`
  );

  // Review Focus 4: LangSwitch links to twin page
  assert.ok(
    html.includes(`class="lang-switch__item" href="${page.twin}"`),
    `${page.file} LangSwitch must link to twin ${page.twin}`
  );

  // No unauthorized third-party requests in src or href
  for (const src of extractAttrValues(html, "src")) {
    assert.ok(
      !src.startsWith("http://") && !src.startsWith("https://"),
      `${page.file} has external src: ${src}`
    );
  }

  const hrefs = extractAttrValues(html, "href");
  for (const href of hrefs) {
    if (href.startsWith("/_astro/")) continue;
    if (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("mailto:")) {
      assert.ok(
        allowedExternalHrefs.has(href),
        `${page.file} has unexpected external href: ${href}`
      );
      assert.ok(!href.includes("//tour"), `${page.file} has double slash in tour href: ${href}`);
    } else if (page.kind === "landing") {
      assert.ok(
        allowedInternalHrefs.has(href),
        `${page.file} has unexpected internal href: ${href}`
      );
    }
  }

  if (page.kind === "landing") {
    const expectedCta = page.lang === "th" ? "ลองจัดคิวชุดดูเลย" : "Try managing a queue";
    const expectedLine =
      page.lang === "th"
        ? "เล่นกับระบบจริงได้ทันที ไม่ต้องมีบัญชี ข้อมูลที่ลองไม่ถูกส่งไปไหน"
        : "Play with the real app right away. No account needed. What you try is not sent anywhere.";
    assert.ok(html.includes(expectedCta), `${page.file} missing agreed CTA text`);
    assert.ok(html.includes(expectedLine), `${page.file} missing agreed reassurance line`);
    assert.ok(hrefs.includes(tourUrl), `${page.file} must link to ${tourUrl}`);

    // Review Focus 2: demo shop link present iff non-empty slug set
    const demoLabel = page.lang === "th" ? "ดูตัวอย่าง" : "See an example";
    if (demoShopUrl) {
      assert.ok(hrefs.includes(demoShopUrl), `${page.file} must link to ${demoShopUrl}`);
      assert.ok(html.includes(demoLabel), `${page.file} must show demo link label`);
      assert.ok(
        !demoShopUrl.replace(/^https?:\/\//, "").includes("//"),
        `demoShopUrl must not have double slash: ${demoShopUrl}`
      );
    } else {
      assert.ok(!html.includes(demoLabel), `${page.file} must hide demo link when slug unset`);
    }
  }

  if (page.kind === "legal") {
    assert.ok(html.includes("legal-draft-banner"), `${page.file} must render draft notice`);
    if (page.lang === "th") {
      assert.ok(!html.includes("คำขอสมัคร"), `${page.file} still contains stale คำขอสมัคร`);
      assert.ok(!html.includes("แบบฟอร์ม"), `${page.file} still contains stale แบบฟอร์ม`);
      assert.ok(!html.includes("หมายเหตุสำหรับเจ้าของ"), `${page.file} still contains owner note`);
    } else {
      assert.ok(
        html.includes("the Thai version prevails"),
        `${page.file} must state Thai version prevails`
      );
    }
  }
}

console.log(`check-dist: OK (${pages.length} pages verified)`);
