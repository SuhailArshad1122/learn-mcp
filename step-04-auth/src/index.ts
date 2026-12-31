import { createMcpHandler } from "agents/mcp/server";
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { z } from "zod";
import { getAuth as getAuthModule } from "./auth";

// ── Types ────────────────────────────────────────────────────────────────────

interface AuthContext {
  orgId: string;
  userId: string;
  role: string;
}

interface Env {
  learn_mcp_step_04_notes: any;
  DB: any;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
}

// ── Better Auth context resolution ───────────────────────────────────────────

async function resolveAuthContext(
  request: Request,
  env: Env
): Promise<AuthContext | null> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  try {
    const auth = getAuthModule(env);
    if (!auth?.api?.getSession) return null;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return null;

    const orgId =
      (session as any).orgId ??
      (session as any).activeOrganizationId ??
      (session as any).organization?.id ??
      "unknown";
    const userId = session.user.id ?? "unknown";
    const role =
      (session as any).role ??
      (session as any).organizationRole ??
      "member";

    return { orgId, userId, role };
  } catch (e) {
    console.error("resolveAuthContext error:", e);
    return null;
  }
}

// ── Server factory ───────────────────────────────────────────────────────────

function createServer({
  NOTES,
  DB,
  authContext,
}: {
  NOTES: any;
  DB: any;
  authContext: AuthContext | null;
}) {
  const server = new McpServer({
    name: "learn-mcp-step-04",
    version: "1.0.0",
  });

  const getOrgId = () => authContext?.orgId ?? null;
  const getUserId = () => authContext?.userId ?? null;
  const getUserRole = () => authContext?.role ?? null;
  const isCurrentUserAdmin = () => getUserRole() === "admin";

  const errorResult = (message: string) => ({
    content: [{ type: "text" as const, text: `Error: ${message}` }],
    isError: true,
  });

  async function getOrgUserPrefix(): Promise<string> {
    const org = getOrgId();
    const user = getUserId();
    if (!org || !user) return "org:unknown:user:unknown";
    return `org:${org}:user:${user}`;
  }

  async function listNoteKeys(): Promise<string[]> {
    const prefix = await getOrgUserPrefix();
    const keys = await NOTES.list({ limit: 50 });
    return keys.keys
      .filter((k) => k.name.startsWith(prefix))
      .map((k) => k.name.replace(prefix, ""));
  }

  async function listNotes() {
    const keyNames = await listNoteKeys();
    const summary = keyNames.length
      ? `Found ${keyNames.length} notes\n${keyNames.join("\n")}`
      : "No notes found";
    return { content: [{ type: "text" as const, text: summary }] };
  }

  async function getNote({ key }: { key: string }) {
    if (!key || key.trim() === "") {
      return errorResult("note key is required and must not be empty");
    }
    const prefixedKey = `${await getOrgUserPrefix()}:note:${key}`;
    const value = await NOTES.get(prefixedKey);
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
    const prefixedKey = `${await getOrgUserPrefix()}:note:${key}`;
    await NOTES.put(prefixedKey, content);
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
    const prefixedKey = `${await getOrgUserPrefix()}:note:${key}`;
    const exists = await NOTES.get(prefixedKey);
    if (exists === null) {
      return errorResult(`no note found with key "${key}" — nothing to delete`);
    }
    await NOTES.delete(prefixedKey);
    return {
      content: [{ type: "text" as const, text: `Success: note "${key}" deleted` }],
    };
  }

  // ── Tools ──────────────────────────────────────────────────────────────────

  server.registerTool(
    "list_notes",
    {
      description:
        "List all notes stored in the server's KV store for the authenticated user's company. Returns up to 50 most recent note keys accessible to this user.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => listNotes()
  );

  server.registerTool(
    "get_note",
    {
      description:
        "Retrieve a specific note by its key. Use when the user wants to read a stored note. Provide the exact note key you want to retrieve.",
      inputSchema: z.object({ key: z.string().min(1).max(100) }),
      annotations: { readOnlyHint: true },
    },
    async ({ key }) => getNote({ key })
  );

  server.registerTool(
    "create_note",
    {
      description:
        "Create or overwrite a note with the given key and content. Use to store a new note or update an existing one. Key must be 1-100 characters, content must be 1-1000 characters.",
      inputSchema: z.object({
        key: z.string().min(1).max(100),
        content: z.string().min(1).max(1000),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ key, content }) => createNote({ key, content })
  );

  server.registerTool(
    "delete_note",
    {
      description:
        "Delete a note by its key. Use when you no longer need a stored note. Providing a key of a non-existent note returns an error — no data is lost.",
      inputSchema: z.object({ key: z.string().min(1).max(100) }),
      annotations: { destructiveHint: true },
    },
    async ({ key }) => deleteNote({ key })
  );

  server.registerTool(
    "list_company_members",
    {
      description:
        "List all users and their roles in the current company. Admin-only: members will receive a 403 error if they try to call this tool.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => {
      if (!isCurrentUserAdmin()) {
        return {
          content: [
            {
              type: "text" as const,
              text: "Error: You must be an admin to list company members",
            },
          ],
          isError: true,
        };
      }
      return {
        content: [
          {
            type: "text" as const,
            text: "Admin feature: list of company members (implementation pending DB query).",
          },
        ],
      };
    }
  );

  // ── Prompts ──────────────────────────────────────────────────────────────

  server.registerPrompt(
    "summarize_notes",
    {
      description:
        "Summarize the stored notes, optionally filtered by a tag argument.",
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
          keyNames.map(async (k: string) => {
            const prefixedKey = `${await getOrgUserPrefix()}:note:${k}`;
            const value = await NOTES.get(prefixedKey);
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
        messages: [{ role: "user", content: { type: "text", text } }],
      };
    }
  );

  // ── Resources ──────────────────────────────────────────────────────────────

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
      const prefixedKey = `${await getOrgUserPrefix()}:note:${key}`;
      const value = await NOTES.get(prefixedKey);
      if (value === null) throw new Error(`no note found with key "${key}"`);
      return {
        contents: [{ uri: uri.href, mimeType: "text/plain", text: value }],
      };
    }
  );

  return server;
}

// ── Worker fetch handler ─────────────────────────────────────────────────────

export default {
  async fetch(request: Request, env: any, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const base = env.BETTER_AUTH_URL ?? url.origin;
    const authBase = `${base}/api/auth`;

    // ── 1. OAuth Protected Resource Metadata (RFC 9728) ─────────────────────
    if (
      url.pathname === "/.well-known/oauth-protected-resource" ||
      url.pathname === "/.well-known/oauth-protected-resource/mcp"
    ) {
      return new Response(
        JSON.stringify({
          resource: `${base}/mcp`,
          authorization_servers: [authBase],
          bearer_methods_supported: ["header"],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // ── 2. Minimal HTML pages for OAuth ─────────────────────────────────────
    if (url.pathname === "/sign-in" && request.method === "GET") {
      const html = `<!doctype html>
<html>
<head><title>Sign in — learn-mcp-step-04</title></head>
<body>
  <h2>Sign in</h2>
  <form id="f">
    <input name="email" type="email" placeholder="Email" required value="test@example.com" />
    <input name="password" type="password" placeholder="Password" required />
    <button type="submit">Sign in</button>
  </form>
  <pre id="msg"></pre>
  <script>
    const urlParams = new URLSearchParams(window.location.search);
    const authQs = urlParams.toString();
    document.getElementById('f').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: fd.get('email'),
          password: fd.get('password')
        })
      });
      if (res.ok) {
        window.location.href = '/api/auth/oauth2/authorize' + authQs;
      } else {
        document.getElementById('msg').textContent = await res.text();
      }
    };
  </script>
</body>
</html>`;
      return new Response(html, { headers: { "Content-Type": "text/html" } });
    }
    if (url.pathname === "/consent" && request.method === "GET") {
      const html = `<!doctype html>
<html>
<head><title>Consent — learn-mcp-step-04</title></head>
<body>
  <h2>Authorize application</h2>
  <p>Allow this client to access your MCP notes?</p>
  <button id="approve">Approve</button>
  <button id="deny">Deny</button>
  <pre id="msg"></pre>
  <script>
    const oauthQuery = window.location.search.replace(/^\\?/, '');

    async function submitConsent(accept) {
      const res = await fetch('/api/auth/sign-in/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          accept: accept,
          oauth_query: oauthQuery
        })
      });

      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        document.getElementById('msg').textContent = JSON.stringify(data);
      }
    }

    document.getElementById('approve').onclick = () => submitConsent(true);
    document.getElementById('deny').onclick = () => submitConsent(false);
  </script>
</body>
</html>`;
      return new Response(html, { headers: { "Content-Type": "text/html" } });
    }

    // ── 3. OAuth Authorization Server Metadata & Better Auth routes ─────────
    const isRootAuthServerMeta =
      url.pathname === "/.well-known/oauth-authorization-server";

    const isPathAuthServerMeta =
      url.pathname.startsWith("/.well-known/oauth-authorization-server/");

    const isBetterAuthRoute = url.pathname.startsWith("/api/auth");

    if (isRootAuthServerMeta || isPathAuthServerMeta || isBetterAuthRoute) {
      try {
        const auth: any = getAuthModule(env);
        if (!auth || typeof auth.handler !== "function") {
          return new Response(
            JSON.stringify({
              error: "auth_not_configured",
              message: "Better Auth instance could not be initialized",
            }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          );
        }

        // Root RFC 8414 probe → rewrite to Better Auth's path-suffixed form.
        // NOTE: Do NOT patch issuer here — it must match the `iss` returned
        // in the authorization response (RFC 9207), which Better Auth sets
        // to `${base}/api/auth`.
        if (isRootAuthServerMeta) {
          const rewrittenUrl = new URL(url);
          rewrittenUrl.pathname =
            "/.well-known/oauth-authorization-server/api/auth";
          const rewritten = new Request(rewrittenUrl.toString(), request);
          return auth.handler(rewritten);
        }

        return auth.handler(request);
      } catch (e: any) {
        console.error("Better Auth handler error:", e);
        return new Response(
          JSON.stringify({
            error: "auth_init_failed",
            message: e?.message ?? String(e),
          }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    // ── 4. MCP endpoint — must be authenticated ─────────────────────────────
    if (url.pathname === "/mcp") {
      const authHeader = request.headers.get("authorization");
      const hasBearer = !!authHeader?.startsWith("Bearer ");

      if (!hasBearer) {
        return new Response(
          JSON.stringify({
            error: "unauthorized",
            message: "OAuth token required to access this MCP server",
          }),
          {
            status: 401,
            headers: {
              "Content-Type": "application/json",
              "WWW-Authenticate": `Bearer realm="learn-mcp-step-04", resource_metadata="${base}/.well-known/oauth-protected-resource"`,
            },
          }
        );
      }

      const authContext = await resolveAuthContext(request, env);

      return createMcpHandler(() =>
        createServer({
          NOTES: env.learn_mcp_step_04_notes,
          DB: env.DB,
          authContext,
        })
      )(request, env, ctx);
    }

    // ── 5. Everything else ──────────────────────────────────────────────────
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
