import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { jwt, organization } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";
import { sso } from "@better-auth/sso";
import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import * as schema from "./db/auth-schema.ts";
import { fetchClientMetadataResource } from "./cimd-fetch.ts";

export interface AuthEnv {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "personal"
  );
}

/**
 * Creates a request-scoped Better Auth instance bound to the Worker's D1
 * database and environment secrets.
 */
export function createAuth(env: AuthEnv, requestOrigin?: string) {
  if (!env.BETTER_AUTH_SECRET || env.BETTER_AUTH_SECRET.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be configured (at least 32 chars)");
  }
  const baseURL = (
    env.BETTER_AUTH_URL ||
    requestOrigin ||
    "http://localhost:8787"
  ).replace(/\/$/, "");
  const db = drizzle(env.DB, { schema });

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema,
    }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL,
    emailAndPassword: {
      enabled: true,
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            // Ensure every user starts with a personal company and admin role.
            const existing = await db
              .select({ id: schema.member.id })
              .from(schema.member)
              .where(eq(schema.member.userId, user.id))
              .limit(1);

            if (existing.length > 0) return;

            const orgId = crypto.randomUUID();
            const label = user.name?.trim() || user.email.split("@")[0] || "Personal";
            const slug = `${slugify(label)}-${orgId.slice(0, 8)}`;

            await db.insert(schema.organization).values({
              id: orgId,
              name: `${label}'s Workspace`,
              slug,
              createdAt: new Date(),
            });

            await db.insert(schema.member).values({
              id: crypto.randomUUID(),
              organizationId: orgId,
              userId: user.id,
              role: "admin",
              createdAt: new Date(),
            });
          },
        },
      },
    },
    plugins: [
      jwt(),
      organization(),
      mcp({
        loginPage: "/login",
        consentPage: "/consent",
        resource: `${baseURL}/mcp`,
        allowDynamicClientRegistration: true,
        allowUnauthenticatedClientRegistration: true,
        customAccessTokenClaims: async ({ user }) => {
          if (!user?.id) return {};
          const memberships = await db
            .select({ organizationId: schema.member.organizationId })
            .from(schema.member)
            .where(eq(schema.member.userId, user.id))
            .limit(1);

          return memberships[0]
            ? { org_id: memberships[0].organizationId }
            : {};
        },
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
}

export type AppAuth = ReturnType<typeof createAuth>;
