import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The same "@/..." imports as in the app (tsconfig.json).
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  // next-intl imports "next/server" in a way that only works when Vitest bundles it.
  test: { server: { deps: { inline: ["next-intl"] } } },
});
