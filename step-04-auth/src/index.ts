import { createMcpHandler } from "agents/mcp/server";
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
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
import { resolveCallerContext, type CallerContext } from "./tenant.ts";

export interface Env extends AuthEnv {
  learn_mcp_step_04_notes: KVNamespace;
}

export function createServer({
  NOTES,
  DB,
  caller,
}: {
  NOTES: KVNamespace;
  DB: D1Database;
  caller: CallerContext;
}) {
  const server = new McpServer({
    name: "learn-mcp-step-04",
    version: "1.0.0",
  });

  const notesKV = NOTES;
  const notePrefix = `org:${caller.orgId}:user:${caller.userId}:note:`;
  const toKvKey = (noteId: string) => `${notePrefix}${noteId}`;

  // ── Helpers ────────────────────────────────────────────────────────────

  const errorResult = (message: string) => ({
    content: [{ type: "text" as const, text: `Error: ${message}` }],
    isError: true,
  });

  async function listNoteKeys(): Promise<string[]> {
    const keys = await notesKV.list({ prefix: notePrefix, limit: 50 });
    return keys.keys.map((k) => k.name.slice(notePrefix.length));
  }

  async function listNotes() {
    const keyNames = await listNoteKeys();
    const summary = keyNames.length
      ? `Found ${keyNames.length} notes\n${keyNames.join("\n")}`
      : "No notes found";
    return {
      content: [{ type: "text" as const, text: summary }],
    };
  }

  async function getNote({ key }: { key: string }) {
    if (!key || key.trim() === "") {
      return errorResult("note key is required and must not be empty");
    }
    const value = await notesKV.get(toKvKey(key));
    if (value === null) {
      return errorResult(`no note found with key "${key}"`);
    }
    return {
      content: [{ type: "text" as const, text: `Note "${key}":\n${value}` }],
    };
  }

  async function createNote({ key, content }: { key: string; content: string }) {
    if (!key || key.trim() === "") {
      return errorResult("note key is required and must not be empty");
    }
    if (key.length > 100) {
      return errorResult(
        `note key is too long (max 100 characters, got ${key.length})`
      );
    }
    if (!content || content.trim() === "") {
      return errorResult("note content is required and must not be empty");
    }
    if (content.length > 1000) {
      return errorResult(
        `note content too long (max 1000 characters, got ${content.length})`
      );
    }
    await notesKV.put(toKvKey(key), content);
    return {
      content: [
        {
          type: "text" as const,
          text: `Success: note "${key}" created with ${content.length} characters`,
        },
      ],
    };
  }

  async function deleteNote({ key }: { key: string }) {
    if (!key || key.trim() === "") {
      return errorResult("note key is required and must not be empty");
    }
    const kvKey = toKvKey(key);
    const exists = await notesKV.get(kvKey);
    if (exists === null) {
      return errorResult(`no note found with key "${key}" — nothing to delete`);
    }
    await notesKV.delete(kvKey);
    return {
      content: [{ type: "text" as const, text: `Success: note "${key}" deleted` }],
    };
  }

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
    "list_notes",
    {
      description:
        "List all notes belonging to the signed-in user in their active company. Returns up to 50 most recent note keys.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => listNotes()
  );

  server.registerTool(
    "get_note",
    {
      description:
        "Retrieve a specific note by its key for the signed-in user. Provide the exact note key you want to retrieve.",
      inputSchema: z.object({ key: z.string().min(1).max(100) }),
      annotations: { readOnlyHint: true },
    },
    async ({ key }) => getNote({ key })
  );

  server.registerTool(
    "create_note",
    {
      description:
        "Create or overwrite a note for the signed-in user with the given key and content. Key must be 1-100 characters, content must be 1-1000 characters.",
      inputSchema: z.object({
        key: z.string().min(1).max(100),
        content: z.string().min(1).max(1000),
      }),
    },
    async ({ key, content }) => createNote({ key, content })
  );

  server.registerTool(
    "delete_note",
    {
      description:
        "Delete one of the signed-in user's notes by its key. Providing a key of a non-existent note returns an error — no data is lost.",
      inputSchema: z.object({ key: z.string().min(1).max(100) }),
      annotations: { destructiveHint: true },
    },
    async ({ key }) => deleteNote({ key })
  );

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

  // ── Prompts ────────────────────────────────────────────────────────────

  server.registerPrompt(
    "summarize_notes",
    {
      description:
        "Summarize the signed-in user's stored notes, optionally filtered by a tag argument.",
      argsSchema: z.object({ tag: z.string().optional() }),
    },
    async ({ tag }) => {
      const keyNames = await listNoteKeys();

      if (keyNames.length === 0) {
        return {
          messages: [
            {
              role: "user",
              content: {
                type: "text",
                text: "There are no notes to summarize. Please ask the user to create some notes first.",
              },
            },
          ],
        };
      }

      const noteDetails = (
        await Promise.all(
          keyNames.map(async (k) => {
            const value = await notesKV.get(toKvKey(k));
            if (value === null) return null;
            const snippet =
              value.length > 100 ? `${value.slice(0, 100)}...` : value;
            return `Key: ${k}\nContent snippet: ${snippet}`;
          })
        )
      ).filter(Boolean);

      const tagLine = tag ? ` focusing on notes related to "${tag}"` : "";
      const text = `Please summarize the${tagLine} notes stored in this MCP server.

There are ${keyNames.length} notes with the following keys and content snippets:
${noteDetails.join("\n\n")}

Please provide a concise summary of the overall themes, topics, or insights from these notes.`;

      return {
        messages: [
          {
            role: "user",
            content: { type: "text", text },
          },
        ],
      };
    }
  );

  // ── Resources ──────────────────────────────────────────────────────────

  server.registerResource(
    "note",
    new ResourceTemplate("note://{key}", {
      list: async () => {
        const keyNames = await listNoteKeys();
        return {
          resources: keyNames.map((key) => ({
            uri: `note://${key}`,
            name: key,
            mimeType: "text/plain",
          })),
        };
      },
    }),
    {
      description: "A note stored in the server's KV store",
      mimeType: "text/plain",
    },
    async (uri, { key }) => {
      const value = await notesKV.get(toKvKey(String(key)));
      if (value === null) {
        throw new Error(`no note found with key "${key}"`);
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "text/plain",
            text: value,
          },
        ],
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
            NOTES: env.learn_mcp_step_04_notes,
            DB: env.DB,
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
