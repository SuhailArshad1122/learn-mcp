# Step 01: Hello World - Notes

## What I built

A minimal remote MCP server on Cloudflare Workers that provides two tools via the MCP protocol over Streamable HTTP:

- **`greet`**: Takes a required `name` string and returns a friendly greeting
- **`get_time`**: Returns the current server time (optional IANA timezone parameter)

The server is **stateless** - a fresh `McpServer` instance is created per request to ensure no state is shared between concurrent calls.

## 🚀 How to Run Locally

```bash
cd step-01-hello-world
npm run dev
```

The server will start at `http://127.0.0.1:<PORT>/mcp` (port varies per session, e.g., 8787, 8789, 8790).

**Important**: The port changes each time you start `wrangler dev`. To use a stable URL, deploy to Cloudflare (see "Deployment" below).

## 🛠️ How to Test the Tools

### Via Claude Desktop (Recommended)

1. Start the server with `npm run dev`
2. Note the port shown (e.g., `Ready on http://127.0.0.1:8790`)
3. In Claude Desktop, go to Settings → Connectors → Add Custom MCP Server
4. URL: `http://127.0.0.1:<PORT>/mcp` (replace `<PORT>` with the noted port)
5. The tools `greet` and `get_time` should appear

**Test the tools in Claude:**

- **`greet`**: Use with `name: "Alice"` (or any name) → expect: `Hello, Alice! Welcome to Stockroom's MCP server.`
- **`get_time`**: Click the tool with no params → expect JSON with `unix`, `iso`, and `timezone: "UTC"`
- **`get_time` with timezone**: Use `{"timezone": "America/New_York"}` (or your preferred timezone)

**Alternative: Use workers.dev URL (Recommended for stability)**

After deploying (see "Deployment" below), configure Claude Desktop with:

```
https://<your-subdomain>.workers.dev/mcp
```

This URL never changes, even if you restart the local server.

### Via ChatGPT (if supported)

1. Connect your MCP server URL in ChatGPT's custom connector settings
2. Available tools: `greet` and `get_time`
3. Test each tool and verify responses

### Via curl (if Bash is allowed)

```bash
# Test greet
curl -s -X POST http://127.0.0.1:<PORT>/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"greet","arguments":{"name":"Alice"}}}'

# Test get_time
curl -s -X POST http://127.0.0.1:<PORT>/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_time"}}'
```

## 🌐 How to Deploy

```bash
npm run deploy
```

or

```bash
npx wrangler deploy
```

This publishes your worker to Cloudflare's global network. After deployment:

- **URL**: `https://<your-subdomain>.workers.dev` (e.g., `https://learn-mcp-step-01.suhail-worker.workers.dev`)
- **MCP endpoint**: `https://<your-subdomain>.workers.dev/mcp`
- **Stable URL**: This URL remains the same across restarts and redeployments

**Deployment output includes**:
- `https://learn-mcp-step-01.suhail-worker.workers.dev` (step-specific URL)
- `https://suhail-worker.workers.dev` (account-level subdomain)

## 📱 Client Connection Summary

| Client | Connection URL | Notes |
|--------|---------------|-------|
| **Claude Desktop** | `http://127.0.0.1:<PORT>/mcp` OR `https://<subdomain>.workers.dev/mcp` | Port changes each local restart; workers.dev URL is stable |
| **ChatGPT** | Custom MCP connector URL | Depends on ChatGPT's MCP support |
| **MCP Inspector** | `npx @modelcontextprotocol/inspector http://127.0.0.1:<PORT>/mcp` OR `npx @modelcontextprotocol/inspector https://<subdomain>.workers.dev/mcp` | Good for debugging tool responses |
| **Direct curl** | `curl -X POST http://127.0.0.1:<PORT>/mcp -H "Content-Type: application/json" -d '...'` | For API testing without a client |

## ⚠️ Important Notes

- **Port stability**: `wrangler dev` assigns a random port each session. Use the deployed workers.dev URL for stable client connections.
- **No auth**: This server has no authentication yet (as specified for Step 01).
- **Stateless design**: Each request gets a fresh `McpServer` instance - no state is kept between requests.
- **MCP protocol**: The server uses Streamable HTTP at `/mcp` with JSON-RPC 2.0 format.
- **This README.md belongs to the bootcamp**: Do not modify the step's README.md - learner write-ups go in NOTES.md.

## 📸 Screenshots

Here are the key screenshots from testing this step:

| Screenshot | Description |
|------------|-------------|
| `claude_MCP.PNG` | MCP server connection and overview in Claude Desktop |
| `claude_tools_greet.PNG` | `greet` tool invoked with `name: "Alice"` |
| `claude_tools_time.PNG` | `get_time` tool showing UTC time response |

![MCP Server](claude_MCP.PNG)
![Greet Tool](claude_tools_greet.PNG)
![Time Tool](claude_tools_time.PNG)

## 📚 Learn More

- **MCP Specification**: https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro
- **Cloudflare Workers**: https://developers.cloudflare.com/workers
- **MCP SDK v2**: `@modelcontextprotocol/server` package
- **Zod 4**: Schema validation library used for tool input validation

---

## 📂 GitHub Desktop Submission

After Claude writes your NOTES.md (build instruction 3), do the rest yourself in GitHub Desktop (build instruction 4):

- In the **Changes** tab, read the diff of NOTES.md and say in one sentence what changed.
- Commit it to main with the summary `step-00: readiness check`.
- In the **History** tab, right-click that commit, choose **Create Tag…**, and name it `step-00-done`.
- Click **Push origin**, which sends the commit and the tag to your fork.
- You pass if you can find both on your fork's GitHub page: the commit in the commit history, and the tag under Tags.

---
This file has been pushed to GitHub, successfully.

*This file was written as part of the CCDV-F Bootcamp Step 01. Learner reflections, test results, and personal notes should be added here. The bootcamp's README.md remains unchanged.*