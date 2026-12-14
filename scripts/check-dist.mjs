import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const distDir = resolve("dist");

const appOrigin = (process.env.PUBLIC_APP_URL || "https://app.cosqueue.com").replace(/\/+$/, "");
const facebookUrl = process.env.PUBLIC_FACEBOOK_URL || "https://www.facebook.com/";
const instagramUrl = process.env.PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/";
const rawSlug = (process.env.PUBLIC_DEMO_SHOP_SLUG ?? "").trim();
const demoShopUrl = !rawSlug
  ? null
  : /^https?:\/\//i.test(rawSlug)
    ? rawSlug.replace(/\/+$/, "")
    : `${appOrigin}/${encodeURIComponent(rawSlug.replace(/^\/+/, ""))}`;
const tourUrl = `${appOrigin}/tour`;

const pages = [
  { file: "index.html", kind: "landing" },
  { file: "terms.html", kind: "legal" },
  { file: "privacy.html", kind: "legal" },
];

const allowedInternalHrefs = new Set([
  "#main-content",
  "/",
  "/terms",
  "/privacy",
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

assert.ok(!existsSync(resolve(distDir, "en.html")), "dist/en.html should not exist with in-place toggle");

for (const page of pages) {
  const fullPath = resolve(distDir, page.file);
  assert.ok(existsSync(fullPath), `${page.file} must exist`);

  const html = readFileSync(fullPath, "utf8");

  assert.match(html, /<meta charset="utf-8"/i, `${page.file} missing utf-8 charset`);
  assert.match(html, /<html\b[^>]*\blang="th"/, `${page.file} must default to lang="th"`);
  assert.ok(html.includes('data-set-lang="th"'), `${page.file} missing TH language button`);
  assert.ok(html.includes('data-set-lang="en"'), `${page.file} missing EN language button`);
  assert.ok(html.includes('data-lang-view="th"'), `${page.file} missing TH view`);
  assert.ok(html.includes('data-lang-view="en"'), `${page.file} missing EN view`);

  // Ensure no inline scripts (strict script-src 'self') and no external src
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i, `${page.file} must not contain inline <script>`);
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
    assert.ok(html.includes("ลองจัดคิวชุดดูเลย"), `${page.file} missing Thai CTA`);
    assert.ok(html.includes("Try managing a queue"), `${page.file} missing English CTA`);
    assert.ok(
      html.includes("เล่นกับระบบจริงได้ทันที ไม่ต้องมีบัญชี ข้อมูลที่ลองไม่ถูกส่งไปไหน"),
      `${page.file} missing Thai reassurance line`
    );
    assert.ok(
      html.includes("Play with the real app right away. No account needed. What you try is not sent anywhere."),
      `${page.file} missing English reassurance line`
    );
    assert.ok(hrefs.includes(tourUrl), `${page.file} must link to ${tourUrl}`);

    if (demoShopUrl) {
      assert.ok(hrefs.includes(demoShopUrl), `${page.file} must link to ${demoShopUrl}`);
      assert.ok(html.includes("ดูตัวอย่าง"), `${page.file} missing Thai demo link`);
      assert.ok(html.includes("See an example"), `${page.file} missing English demo link`);
    } else {
      assert.ok(!html.includes("ดูตัวอย่าง"), `${page.file} must hide Thai demo link when slug unset`);
      assert.ok(!html.includes("See an example"), `${page.file} must hide English demo link when slug unset`);
    }
  }

  if (page.kind === "legal") {
    assert.ok(html.includes("legal-draft-banner"), `${page.file} must render draft notice`);
    assert.ok(!html.includes("คำขอสมัคร"), `${page.file} still contains stale คำขอสมัคร`);
    assert.ok(!html.includes("แบบฟอร์ม"), `${page.file} still contains stale แบบฟอร์ม`);
    assert.ok(!html.includes("หมายเหตุสำหรับเจ้าของ"), `${page.file} still contains owner note`);
    assert.ok(
      html.includes("the Thai version prevails"),
      `${page.file} must state Thai version prevails`
    );
  }
}

console.log(`check-dist: OK (${pages.length} bilingual pages verified)`);
