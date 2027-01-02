import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { jwt, organization } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";
import { sso } from "@better-auth/sso";
import { fetchClientMetadataResource } from "./cimd-fetch.ts";

/**
 * CLI-only Better Auth instance used by `npx auth generate` to emit the
 * Drizzle SQLite schema for all enabled plugins.
 */
export const auth = betterAuth({
  database: drizzleAdapter({} as never, {
    provider: "sqlite",
  }),
  secret: "cli-placeholder-secret-not-used-at-runtime",
  baseURL: "http://localhost:8787",
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    jwt(),
    organization(),
    mcp({
      loginPage: "/login",
      consentPage: "/consent",
      resource: "http://localhost:8787/mcp",
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
    }),
    cimd({
      fetchClientMetadataResource,
      metadataProfile: "mcp-2026-07-28",
    }),
    sso({
      organizationProvisioning: {
        disabled: false,
        defaultRole: "member",
      },
    }),
  ],
});
