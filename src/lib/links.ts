import {
  PUBLIC_APP_URL,
  PUBLIC_DEMO_SHOP_SLUG,
  PUBLIC_FACEBOOK_URL,
  PUBLIC_INSTAGRAM_URL,
} from "astro:env/client";

const appOrigin = PUBLIC_APP_URL.replace(/\/+$/, "");

export function appUrl(path = ""): string {
  const clean = path.replace(/^\/+/, "");
  return clean ? `${appOrigin}/${clean}` : appOrigin;
}

export const tourUrl = appUrl("tour");

const rawDemoSlug = PUBLIC_DEMO_SHOP_SLUG?.trim() ?? "";
export const demoShopUrl: string | null = !rawDemoSlug
  ? null
  : /^https?:\/\//i.test(rawDemoSlug)
    ? rawDemoSlug.replace(/\/+$/, "")
    : appUrl(encodeURIComponent(rawDemoSlug.replace(/^\/+/, "")));

export const facebookUrl = PUBLIC_FACEBOOK_URL;
export const instagramUrl = PUBLIC_INSTAGRAM_URL;
