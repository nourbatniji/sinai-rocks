import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The same "@/..." imports as in the app (tsconfig.json).
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
});
