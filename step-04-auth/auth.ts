import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";

export interface AuthEnv {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
}

export function getAuth(env: AuthEnv) {
  const baseURL =
    env.BETTER_AUTH_URL ??
    "https://learn-mcp-step-04.suhail-worker.workers.dev";

  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL,
    basePath: "/api/auth",
    database: env.DB,
    emailAndPassword: { enabled: true },
    trustedOrigins: [baseURL],
    disabledPaths: ["/token"],
    advanced: {
      database: {
        validateSchema: false,
      },
    },
    plugins: [
      jwt({ disableSettingJwtHeader: true }),
      mcp({
        loginPage: "/sign-in",
        consentPage: "/consent",
        resource: `${baseURL}/mcp`,
        // Enable DCR: registration_endpoint only appears in discovery metadata when this is true
        allowDynamicClientRegistration: true,
        // Allow unauthenticated clients (e.g., MCP Inspector) to register public clients
        allowUnauthenticatedClientRegistration: true,
        // Infer application_type so clients that omit it (Inspector, Claude, etc.) can register
        clientRegistrationDefaultApplicationType: "infer",
      }),
    ],
  });
}

export default { getAuth };