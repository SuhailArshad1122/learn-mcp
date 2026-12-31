# Step 04: Adding Authorization with Better Auth and D1 - NOTES.md

## What I built

Deployed `learn-mcp-step-04` to Cloudflare Workers at:
<https://learn-mcp-step-04.suhail-worker.workers.dev>

The server now provides MCP primitives with OAuth authorization via Better Auth and Cloudflare D1.

Better Auth setup with organization plugin, D1 database, and MCP integration.

Every user belongs to a company with a role (`member` or `admin`), and a first sign-in creates a personal company. Notes stay in Workers KV, with every key prefixed by the company and the owner's user ID (`org:<orgId>:user:<userId>:note:<noteId>`), so each user sees only their own notes. A new admin-only `list_company_members` tool shows a role check at work.

Better Auth MCP packages: `mcp()` from `@better-auth/mcp` (it is the OAuth server, so don't add `oauthProvider()` as well), `cimd()` from `@better-auth/cimd` for Client ID Metadata Documents, and the `jwt()` plugin. Keep Dynamic Client Registration only as the fallback the spec still allows.

D1 database for auth data only. Business data moves to Neon with row-level security.

---

## Reflection

**What I learned**: Better Auth provides OAuth sign-in for MCP servers, with D1 as the auth database. Every user belongs to a company (tenant) with a role (member or admin). Resource keys are now prefixed with org and user ID for per-user isolation.

**What was hard**: Setting up Better Auth's MCP plugin configuration and ensuring the D1 database schema was correctly generated. The organization plugin requires careful config of companies, members, and roles.

**What I will learn next**: How per-user data isolation works with KV key prefixing, and how the tenant module resolves the company from the verified token on each request.

**Completed actions**: Set up Better Auth with MCP plugin, cimd plugin, and jwt plugin. Created D1 database and applied migrations. Protected the /mcp endpoint with OAuth token validation.

---

## 📸 Screenshots

- **Claude**: [Add screenshot showing sign-in and using authorized notes in Claude]
- **ChatGPT**: [Add screenshot showing sign-in and using authorized notes in ChatGPT, or note if not yet supported]

---

## 📚 References

- [MCP: Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Better Auth: MCP plugin](https://better-auth.com/docs/plugins/mcp)
- [Better Auth: organization plugin](https://better-auth.com/docs/plugins/organization)
- [Better Auth: CIMD plugin](https://better-auth.com/docs/plugins/cimd)
- [Better Auth: JWT plugin](https://better-auth.com/docs/plugins/jwt)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
