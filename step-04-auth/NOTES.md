# Step 04 notes: Adding Authorization with Better Auth and D1

Live server: https://learn-mcp-step-04.suhail-worker.workers.dev/mcp
Route: On my own
Hours: in class ___ · at home ___ · total ___
Defence video: <add link>

## What I built and how to run it

Added OAuth 2.1 authorization with Better Auth (`@better-auth/mcp`, `@better-auth/cimd`, `@better-auth/sso`, `jwt()`, and `organization()`) backed by Cloudflare D1 (`learn-mcp-step-04-auth`). Every user belongs to a company with a role (`member` or `admin`), `/mcp` requires a valid Bearer token with RFC 8707 audience validation, notes in Workers KV are prefixed with `org:<orgId>:user:<userId>:note:<noteId>`, and `list_company_members` enforces an admin role check.

```bash
cd step-04-auth
npm install
npm run typecheck
npm test
npm run deploy
```

## My decisions

- Kept email/password sign-in as the baseline and added `@better-auth/sso` with `organizationProvisioning` (`defaultRole: "member"`) so company staff can sign in via OIDC/SAML while our D1 `member` table still controls authorization.
- Used CIMD (`@better-auth/cimd` with `mcp-2026-07-28`) as the preferred registration method with DCR enabled as a fallback.
- Enforced redirect refusal (`301`, `302`, `303`, `307`, `308`) and private-IP blocking in `fetchClientMetadataResource` while allowing `304 Not Modified` for `If-None-Match` revalidation.

## Enterprise-Managed Authorization vs. SSO

- **How Enterprise-Managed Authorization (EMA) differs from SSO:**
  - **SSO (`@better-auth/sso`):** An interactive browser sign-in flow where a user clicks "Sign in with Company SSO", authenticates with their company's Identity Provider (Okta, Microsoft Entra ID, etc.), returns to Better Auth, and then approves the MCP OAuth consent screen. Better Auth issues the MCP access token after user interaction.
  - **Enterprise-Managed Authorization (`io.modelcontextprotocol/enterprise-managed-authorization`):** Shifts the admission decision to the company's IdP so individual employees do not click a consent screen. The employee signs into the AI client once, the IdP evaluates organizational policy and issues an **ID-JAG** (Identity Assertion JWT Authorization Grant), and the AI client exchanges that ID-JAG directly at our token endpoint (`grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer`) for an MCP access token.
- **What our auth server would need to accept an ID-JAG:**
  1. Verify the ID-JAG signature against the company Identity Provider's published JWKS keys.
  2. Validate the `iss` (trusted company IdP issuer), `aud` (our auth server / MCP resource identifier), and `exp` (not expired, plus replay protection on `jti`).
  3. Map the ID-JAG's `sub` (and `email`, for linking existing accounts) to a user and linked company (`organizationId`) in D1, checking their active membership and role.
  4. Mint and return our own OAuth access token (bound to our `/mcp` resource and `org_id`).
- **Better Auth support check:** Checked `@better-auth/oauth-provider` and `@better-auth/mcp` v1.7.32—Better Auth does not yet ship built-in ID-JAG / `jwt-bearer` grant handling for Enterprise-Managed Authorization, so it was not built here.

## Practice

Practice:

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
