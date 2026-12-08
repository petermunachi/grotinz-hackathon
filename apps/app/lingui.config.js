import { defineConfig } from "@lingui/cli";

const defaultLocale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || "en";

export default defineConfig({
  sourceLocale: defaultLocale,
  locales: ["en", "kr"],
  catalogs: [
    {
      path: "locales/{locale}/messages",
      include: ["pages", "components", "utils"],
      exclude: ["**/node_modules/**"],
    },
  ],
  compileNamespace: "ts",
  format: "po",
});