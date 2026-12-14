import {
  PUBLIC_APP_URL,
  PUBLIC_FACEBOOK_URL,
  PUBLIC_INSTAGRAM_URL,
} from "astro:env/client";

function assertHttpsUrl(raw: string, name: string): string {
  const parsed = new URL(raw);
  if (parsed.protocol !== "https:") {
    throw new Error(`${name} must use https: protocol (got ${parsed.protocol})`);
  }
  return raw;
}

const appOrigin = assertHttpsUrl(PUBLIC_APP_URL, "PUBLIC_APP_URL").replace(/\/+$/, "");

export function appUrl(path = ""): string {
  const clean = path.replace(/^\/+/, "");
  return clean ? `${appOrigin}/${clean}` : appOrigin;
}

export const tourUrl = appUrl("tour");
export const facebookUrl = assertHttpsUrl(PUBLIC_FACEBOOK_URL, "PUBLIC_FACEBOOK_URL");
export const instagramUrl = assertHttpsUrl(PUBLIC_INSTAGRAM_URL, "PUBLIC_INSTAGRAM_URL");
