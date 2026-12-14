import {
  PUBLIC_APP_URL,
  PUBLIC_FACEBOOK_URL,
  PUBLIC_INSTAGRAM_URL,
} from "astro:env/client";

const appOrigin = PUBLIC_APP_URL.replace(/\/+$/, "");

export function appUrl(path = ""): string {
  const clean = path.replace(/^\/+/, "");
  return clean ? `${appOrigin}/${clean}` : appOrigin;
}

export const tourUrl = appUrl("tour");
export const facebookUrl = PUBLIC_FACEBOOK_URL;
export const instagramUrl = PUBLIC_INSTAGRAM_URL;
