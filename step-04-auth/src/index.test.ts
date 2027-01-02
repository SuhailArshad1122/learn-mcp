/// <reference types="@cloudflare/vitest-plugin/types" />
import { describe, it, expect, vi, afterEach } from "vitest";
import { env, SELF, createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { createMcpHandler } from "agents/mcp/server";
import { createServer, type Env } from "./index.ts";
import { fetchClientMetadataResource } from "./cimd-fetch.ts";
import type { CallerContext } from "./tenant.ts";

const typedEnv = env as unknown as Env;

async function callTool(
  caller: CallerContext,
  name: string,
  args: Record<string, unknown> = {}
) {
  const ctx = createExecutionContext();
  const handler = createMcpHandler(() =>
    createServer({
      NOTES: typedEnv.learn_mcp_step_04_notes,
      DB: typedEnv.DB,
      caller,
    })
  );

  const req = new Request("http://localhost:8787/mcp", {
    method: "POST",
    headers: {
      Host: "localhost:8787",
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name, arguments: args },
    }),
  });

  const res = await handler(req, typedEnv, ctx);
  await waitOnExecutionContext(ctx);
  const text = await res.text();
  const jsonLine = text
    .split("\n")
    .find((line) => line.startsWith("data: "))
    ?.slice("data: ".length);
  const payload = JSON.parse(jsonLine ?? text);
  if (!payload.result) {
    throw new Error(`Unexpected MCP response (${res.status}): ${text}`);
  }
  return payload.result as {
    content: Array<{ type: string; text: string }>;
    isError?: boolean;
  };
}

describe("step-04-auth", () => {
  it("returns 401 with WWW-Authenticate discovery header when /mcp has no token", async () => {
    const res = await SELF.fetch("http://localhost:8787/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });

    expect(res.status).toBe(401);
    const wwwAuth = res.headers.get("www-authenticate");
    expect(wwwAuth).toBeTruthy();
    expect(wwwAuth).toContain("resource_metadata=");
  });

  it("isolates notes per user even within the same company", async () => {
    const alice: CallerContext = {
      userId: "user-alice",
      orgId: "org-shared",
      role: "member",
    };
    const bob: CallerContext = {
      userId: "user-bob",
      orgId: "org-shared",
      role: "member",
    };

    const created = await callTool(alice, "create_note", {
      key: "secret-plan",
      content: "Alice private note",
    });
    expect(created.isError).not.toBe(true);

    // Verify KV stores the key under the org+user prefix
    const stored = await typedEnv.learn_mcp_step_04_notes.get(
      "org:org-shared:user:user-alice:note:secret-plan"
    );
    expect(stored).toBe("Alice private note");

    // Bob cannot list or read Alice's note
    const bobList = await callTool(bob, "list_notes");
    expect(bobList.content[0]?.text).toBe("No notes found");

    const bobGet = await callTool(bob, "get_note", { key: "secret-plan" });
    expect(bobGet.isError).toBe(true);
    expect(bobGet.content[0]?.text).toContain("no note found");
  });

  it("rejects member calls to list_company_members with a 403-style error", async () => {
    const memberCaller: CallerContext = {
      userId: "user-bob",
      orgId: "org-shared",
      role: "member",
    };

    const res = await callTool(memberCaller, "list_company_members");
    expect(res.isError).toBe(true);
    expect(res.content[0]?.text).toContain("403 Forbidden");
  });

  it("allows admin calls to list_company_members", async () => {
    // Seed org, user, and admin member in D1 for this test
    await typedEnv.DB.exec(
      "CREATE TABLE IF NOT EXISTS user (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, email_verified INTEGER NOT NULL DEFAULT 0, image TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);"
    );
    await typedEnv.DB.exec(
      "CREATE TABLE IF NOT EXISTS member (id TEXT PRIMARY KEY, organization_id TEXT NOT NULL, user_id TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', created_at INTEGER NOT NULL);"
    );
    await typedEnv.DB.exec(
      "INSERT OR REPLACE INTO user (id, name, email, email_verified, created_at, updated_at) VALUES ('user-admin', 'Admin User', 'admin@example.com', 1, 1, 1);"
    );
    await typedEnv.DB.exec(
      "INSERT OR REPLACE INTO member (id, organization_id, user_id, role, created_at) VALUES ('mem-1', 'org-admin-test', 'user-admin', 'admin', 1);"
    );

    const adminCaller: CallerContext = {
      userId: "user-admin",
      orgId: "org-admin-test",
      role: "admin",
    };

    const res = await callTool(adminCaller, "list_company_members");
    expect(res.isError).not.toBe(true);
    expect(res.content[0]?.text).toContain("Admin User");
    expect(res.content[0]?.text).toContain("admin@example.com");
  });
});

describe("fetchClientMetadataResource (CIMD security)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([301, 302, 303, 307, 308])(
    "refuses %i redirect responses",
    async (status) => {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
        new Response(null, {
          status,
          headers: { Location: "https://evil.example/redirect" },
        })
      );

      await expect(
        fetchClientMetadataResource("https://chatgpt.com/oauth/client.json")
      ).rejects.toThrow(`refused redirect (${status})`);
    }
  );

  it("lets 304 Not Modified through for If-None-Match revalidation", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(null, { status: 304, headers: { ETag: '"v1"' } })
    );

    const res = await fetchClientMetadataResource(
      "https://chatgpt.com/oauth/client.json",
      { headers: { "If-None-Match": '"v1"' } }
    );
    expect(res.status).toBe(304);
  });

  it("rejects non-HTTPS and private/loopback hosts", async () => {
    await expect(
      fetchClientMetadataResource("http://chatgpt.com/oauth/client.json")
    ).rejects.toThrow("HTTPS");
    await expect(
      fetchClientMetadataResource("https://169.254.169.254/latest/meta-data")
    ).rejects.toThrow("not allowed");
    await expect(
      fetchClientMetadataResource("https://127.0.0.1/client.json")
    ).rejects.toThrow("not allowed");
  });
});
