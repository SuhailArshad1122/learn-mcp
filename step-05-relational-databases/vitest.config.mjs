import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";

export default defineConfig({
  plugins: [
    cloudflareTest({
      config: true,
      miniflare: {
        bindings: {
          BETTER_AUTH_SECRET: "test-only-secret-at-least-32-characters-long",
        },
      },
    }),
  ],
});
