import type { ClientMetadataResourceFetch } from "@better-auth/oauth-provider";

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "::1" ||
    host === "0.0.0.0"
  ) {
    return true;
  }
  // Reject IPv4 private, loopback, and link-local (metadata) ranges
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [, a, b] = ipv4.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Fetches a Client ID Metadata Document (or its jwks_uri) with redirect
 * refusal while preserving 304 Not Modified for If-None-Match revalidation.
 */
export const fetchClientMetadataResource: ClientMetadataResourceFetch = async (
  input,
  init
) => {
  const url =
    typeof input === "string"
      ? new URL(input)
      : input instanceof URL
        ? input
        : new URL(input.url);

  if (url.protocol !== "https:") {
    throw new Error(`CIMD metadata URL must use HTTPS: ${url.origin}`);
  }
  if (url.username || url.password) {
    throw new Error("CIMD metadata URL must not contain credentials");
  }
  if (isBlockedHostname(url.hostname)) {
    throw new Error(`CIMD metadata URL host is not allowed: ${url.hostname}`);
  }

  const headers = new Headers(init?.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (!headers.has("User-Agent")) {
    headers.set("User-Agent", "learn-mcp-step-04/1.0");
  }

  const response = await fetch(url.toString(), {
    ...init,
    headers,
    redirect: "manual",
    signal: init?.signal ?? AbortSignal.timeout(5000),
  });

  if (REDIRECT_STATUSES.has(response.status)) {
    throw new Error(
      `CIMD metadata fetch refused redirect (${response.status}) from ${url.origin}`
    );
  }

  return response;
};
