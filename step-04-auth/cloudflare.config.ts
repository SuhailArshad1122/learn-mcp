import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const KV_NAMESPACE_ID = "079067c4e4854064b1573fe3d5599e70";
const D1_DATABASE_ID = "dbf07bc1-f4ac-4946-9596-2ec0f2226a4d";

export default defineConfig({
  worker: {
    name: "learn-mcp-step-04",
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
      learn_mcp_step_04_notes: bindings.kv({
        id: KV_NAMESPACE_ID,
      }),
      DB: bindings.d1({
        id: D1_DATABASE_ID,
      }),
    },
  },
});
