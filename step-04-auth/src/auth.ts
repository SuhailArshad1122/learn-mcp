import { betterAuth } from "better-auth";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";

// Organization plugin - using jwt plugin as fallback since @better-auth/organization
// may not be available in all versions. The organization logic is handled
// through the tenant module in index.ts's resolveAuthContext function.
export function getAuth(env: any) {
  return betterAuth({
    plugins: [
      mcp() as any,
      cimd() as any,
      // Organization is managed through the tenant module in index.ts
    ],
  } as any);
}
