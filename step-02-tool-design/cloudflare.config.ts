export default {
  projectName: "learn-mcp-step-02",
  compatibilityDate: "2026-12-24",
  vit: {
    config: {
      plugins: ["@cloudflare/vitest-plugin"],
    },
  },
  modules: {
    postcss: "tailwindcss",
  },
} satisfies Config;