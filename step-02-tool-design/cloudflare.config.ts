import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "learn-mcp-step-02",
    entrypoint,
    compatibilityDate: "2026-12-24",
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
      learn_mcp_step_02_notes: bindings.kv({
        id: "7cea13a2612f446c81c2ece9363f11f1",
      }),
    },
  },
});