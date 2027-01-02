import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { requireMcpAuth } from "@better-auth/mcp";
import {
  oauthProviderAuthServerMetadata,
  oauthProviderOpenIdConfigMetadata,
} from "@better-auth/oauth-provider";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { z } from "zod";
import { createAuth, type AuthEnv } from "./auth.ts";
import { renderConsentPage, renderLoginPage } from "./auth-pages.ts";
import * as schema from "./db/auth-schema.ts";
import { withNeonClient } from "./db/neon.ts";
import { resolveCallerContext, type CallerContext } from "./tenant.ts";

export interface Env extends AuthEnv {
  DATABASE_URL: string;
}

export function createServer({
  DB,
  DATABASE_URL,
  caller,
}: {
  DB: D1Database;
  DATABASE_URL: string;
  caller: CallerContext;
}) {
  const server = new McpServer({
    name: "learn-mcp-step-05",
    version: "1.0.0",
  });

  async function listCompanyMembers() {
    if (caller.role !== "admin") {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error (403 Forbidden): only company admins can list company members. Your role is "${caller.role}".`,
          },
        ],
        isError: true,
      };
    }

    const db = drizzle(DB, { schema });
    const members = await db
      .select({
        userId: schema.member.userId,
        role: schema.member.role,
        name: schema.user.name,
        email: schema.user.email,
      })
      .from(schema.member)
      .innerJoin(schema.user, eq(schema.member.userId, schema.user.id))
      .where(eq(schema.member.organizationId, caller.orgId));

    const summary = members.length
      ? members
          .map((m) => `- ${m.name} (${m.email}) — role: ${m.role}`)
          .join("\n")
      : "No members found";

    return {
      content: [
        {
          type: "text" as const,
          text: `Company ${caller.orgId} members (${members.length}):\n${summary}`,
        },
      ],
      structuredContent: { orgId: caller.orgId, members } as unknown as Record<
        string,
        unknown
      >,
    };
  }

  // ── Tools ──────────────────────────────────────────────────────────────

  server.registerTool(
    "whoami",
    {
      description:
        "Return the signed-in user's ID, active company ID, and current role.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => ({
      content: [
        {
          type: "text" as const,
          text: `User: ${caller.userId}\nCompany: ${caller.orgId}\nRole: ${caller.role}`,
        },
      ],
      structuredContent: caller as unknown as Record<string, unknown>,
    })
  );

  server.registerTool(
    "list_company_members",
    {
      description:
        "List all members and their roles in the active company. Admin-only.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => listCompanyMembers()
  );

  server.registerTool(
    "db_health",
    {
      description:
        "Check connectivity to the Neon Postgres business database.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => {
      const result = await withNeonClient(DATABASE_URL, async (client) => {
        const res = await client.query<{ ok: number }>("SELECT 1 AS ok");
        return res.rows[0]?.ok === 1;
      });
      return {
        content: [
          {
            type: "text" as const,
            text: result
              ? "Neon Postgres connection OK"
              : "Neon Postgres connection check failed",
          },
        ],
        structuredContent: { ok: result },
      };
    }
  );

  return server;
}

function withDiscoveryCors(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Accept");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);
    const baseURL = (env.BETTER_AUTH_URL || url.origin).replace(/\/$/, "");
    const auth = createAuth(env, url.origin);

    const isDiscoveryRoute =
      url.pathname === "/.well-known/oauth-authorization-server" ||
      url.pathname === "/.well-known/openid-configuration" ||
      url.pathname === "/.well-known/oauth-protected-resource" ||
      url.pathname === "/.well-known/oauth-protected-resource/mcp";

    if (isDiscoveryRoute && request.method === "OPTIONS") {
      return withDiscoveryCors(new Response(null, { status: 204 }));
    }

    if (url.pathname === "/.well-known/oauth-authorization-server") {
      return withDiscoveryCors(
        await oauthProviderAuthServerMetadata(auth)(request)
      );
    }

    if (url.pathname === "/.well-known/openid-configuration") {
      return withDiscoveryCors(
        await oauthProviderOpenIdConfigMetadata(auth)(request)
      );
    }

    if (
      url.pathname === "/.well-known/oauth-protected-resource" ||
      url.pathname === "/.well-known/oauth-protected-resource/mcp"
    ) {
      const metadataUrl = new URL(
        "/api/auth/.well-known/oauth-protected-resource",
        url.origin
      );
      return withDiscoveryCors(
        await auth.handler(new Request(metadataUrl, request))
      );
    }

    if (url.pathname.startsWith("/api/auth/")) {
      return auth.handler(request);
    }

    if (url.pathname === "/login") {
      return renderLoginPage();
    }

    if (url.pathname === "/consent") {
      return renderConsentPage();
    }

    const protectedMcp = requireMcpAuth(
      auth,
      async (req, claims) => {
        const caller = await resolveCallerContext(env.DB, claims);
        if (!caller) {
          return Response.json(
            {
              error: "forbidden",
              error_description: "Active company membership required",
            },
            { status: 403 }
          );
        }

        return createMcpHandler(() =>
          createServer({
            DB: env.DB,
            DATABASE_URL: env.DATABASE_URL,
            caller,
          })
        )(req, env, ctx);
      },
      {
        resource: `${baseURL}/mcp`,
      }
    );

    return protectedMcp(request);
  },
} satisfies ExportedHandler<Env>;
