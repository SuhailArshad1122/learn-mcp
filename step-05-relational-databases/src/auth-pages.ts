function htmlResponse(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

/**
 * Minimal email/password sign-in and sign-up page for browser-based OAuth
 * flows initiated by Claude or ChatGPT.
 */
export function renderLoginPage(): Response {
  return htmlResponse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Sign in — learn-mcp-step-05</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 400px; margin: 4rem auto; padding: 0 1rem; color: #111; }
    h1 { font-size: 1.25rem; }
    label { display: block; margin-top: 0.75rem; font-size: 0.9rem; }
    input { width: 100%; padding: 0.5rem; margin-top: 0.25rem; box-sizing: border-box; }
    .actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
    button { flex: 1; padding: 0.6rem; cursor: pointer; }
    #status { margin-top: 1rem; color: #b91c1c; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>Sign in to Stockroom Notes</h1>
  <form id="auth-form">
    <label>Name (for sign up) <input id="name" type="text" autocomplete="name" /></label>
    <label>Email <input id="email" type="email" required autocomplete="email" /></label>
    <label>Password <input id="password" type="password" required minlength="8" autocomplete="current-password" /></label>
    <div class="actions">
      <button type="submit" data-mode="signin">Sign in</button>
      <button type="button" id="signup-btn">Create account</button>
    </div>
    <div class="actions">
      <button type="button" id="sso-btn">Sign in with Company SSO</button>
    </div>
  </form>
  <p id="status"></p>
  <script>
    const status = document.getElementById("status");
    const params = new URLSearchParams(location.search);
    const nextUrl = "/api/auth/oauth2/authorize?" + params.toString();

    async function submit(mode) {
      status.textContent = "";
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      const name = document.getElementById("name").value || email.split("@")[0];
      const endpoint = mode === "signup" ? "/api/auth/sign-up/email" : "/api/auth/sign-in/email";
      const payload = mode === "signup" ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        status.textContent = err.message || "Authentication failed (" + res.status + ")";
        return;
      }
      location.href = params.has("client_id") ? nextUrl : "/";
    }

    async function signInWithSso() {
      status.textContent = "";
      const email = document.getElementById("email").value;
      if (!email) {
        status.textContent = "Enter your work email first to look up your company SSO provider.";
        return;
      }
      const res = await fetch("/api/auth/sign-in/sso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          callbackURL: params.has("client_id") ? nextUrl : "/",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.url) {
        location.href = data.url;
        return;
      }
      status.textContent = data.message || "Company SSO lookup failed (" + res.status + ")";
    }

    document.getElementById("auth-form").addEventListener("submit", (e) => {
      e.preventDefault();
      submit("signin");
    });
    document.getElementById("signup-btn").addEventListener("click", () => submit("signup"));
    document.getElementById("sso-btn").addEventListener("click", signInWithSso);
  </script>
</body>
</html>`);
}

/**
 * OAuth consent page where the signed-in user approves or denies the MCP
 * client's requested scopes.
 */
export function renderConsentPage(): Response {
  return htmlResponse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Authorize Connector — learn-mcp-step-05</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 420px; margin: 4rem auto; padding: 0 1rem; color: #111; }
    h1 { font-size: 1.25rem; }
    .actions { display: flex; gap: 0.5rem; margin-top: 1.25rem; }
    button { flex: 1; padding: 0.6rem; cursor: pointer; }
    #status { margin-top: 1rem; color: #b91c1c; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>Authorize MCP Access</h1>
  <p id="details">An AI client is requesting access to your Stockroom Notes account.</p>
  <div class="actions">
    <button id="allow-btn">Allow</button>
    <button id="deny-btn">Deny</button>
  </div>
  <p id="status"></p>
  <script>
    const params = new URLSearchParams(location.search);
    const scope = params.get("scope") || "";
    const clientId = params.get("client_id") || "unknown client";
    document.getElementById("details").textContent =
      "Client " + clientId + " is requesting access" + (scope ? " (" + scope + ")" : "") + ".";

    async function decide(accept) {
      const res = await fetch("/api/auth/oauth2/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accept,
          scope: scope || undefined,
          oauth_query: location.search.slice(1),
        }),
      });
      const data = await res.json().catch(() => ({}));
      const targetUrl = data.url || data.redirectURI;
      if (targetUrl) {
        location.href = targetUrl;
        return;
      }
      document.getElementById("status").textContent =
        data.message || "Consent request failed (" + res.status + ")";
    }

    document.getElementById("allow-btn").addEventListener("click", () => decide(true));
    document.getElementById("deny-btn").addEventListener("click", () => decide(false));
  </script>
</body>
</html>`);
}
