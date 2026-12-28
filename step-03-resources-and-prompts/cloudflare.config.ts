import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const KV_NAMESPACE_ID = "b87458a33cd441c69e4a5f57748e9e14";

export default defineConfig({
  worker: {
    name: "learn-mcp-step-03",
    entrypoint,
    compatibilityDate: "2026-12-26",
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
      learn_mcp_step_03_notes: bindings.kv({
        id: KV_NAMESPACE_ID,
      }),
    },
  },
});