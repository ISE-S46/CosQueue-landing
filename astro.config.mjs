import { defineConfig, envField } from "astro/config";

export default defineConfig({
  site: "https://cosqueue.com",
  build: {
    format: "file",
  },
  trailingSlash: "never",
  i18n: {
    locales: ["th", "en"],
    defaultLocale: "th",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  env: {
    schema: {
      PUBLIC_APP_URL: envField.string({
        context: "client",
        access: "public",
        url: true,
        default: "https://app.cosqueue.com",
      }),
      PUBLIC_FACEBOOK_URL: envField.string({
        context: "client",
        access: "public",
        url: true,
        default: "https://www.facebook.com/",
      }),
      PUBLIC_INSTAGRAM_URL: envField.string({
        context: "client",
        access: "public",
        url: true,
        default: "https://www.instagram.com/",
      }),
      PUBLIC_DEMO_SHOP_SLUG: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
    },
  },
});
