import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const D1_DATABASE_ID = "b4108230-a12a-48c2-8fdf-f6c0397dc041";

export default defineConfig({
  worker: {
    name: "learn-mcp-step-05",
    entrypoint,
    compatibilityDate: "2026-12-31",
    observability: {
      logs: {
        enabled: true,
        headSamplingRate: 1,
        invocationLogs: true,
        persist: true,
      },
      traces: {
        enabled: false,
        headSamplingRate: 1,
        persist: true,
      },
    },
    env: {
      DB: bindings.d1({
        id: D1_DATABASE_ID,
      }),
    },
  },
});
