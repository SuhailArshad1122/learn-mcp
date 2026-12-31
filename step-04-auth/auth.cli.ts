// auth.cli.ts (project root)
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";

export const auth = betterAuth({
  secret: "cli-placeholder-secret",
  baseURL: "http://localhost:3000",
  basePath: "/api/auth",
  database: {} as any,
  emailAndPassword: { enabled: true },
  disabledPaths: ["/token"],
  plugins: [
    jwt({ disableSettingJwtHeader: true }),
    mcp({
      loginPage: "/sign-in",
      consentPage: "/consent",
      resource: "http://localhost:3000/mcp",
      allowUnauthenticatedClientRegistration: true,
    }),
  ],
});