# Step 02: Designing Good Tools - Notes

## What I built

Refactored the Step 1 hello world server into a notes toolset with four tools stored in Cloudflare Workers KV:

- **`list_notes`**: Lists all notes stored in the KV namespace
- **`get_note`**: Retrieves a single note by its key
- **`create_note`**: Creates a new note with text content
- **`delete_note`**: Deletes a note by its key (marked destructive)

The server is **stateless** - a fresh `McpServer` instance is created per request to ensure no state is shared between concurrent calls, and notes are stored in Workers KV so they survive across all Worker copies.

## 🚀 How to Run Locally

```bash
cd step-02-tool-design
npm run dev
```

The server will start at `http://127.0.0.1:<PORT>/mcp` (port varies per session).

**Important**: The port changes each time you start `cf dev`. To use a stable URL, deploy to Cloudflare (see "Deployment" below).

## 🛠️ How to Test the Tools

### Via Claude Desktop (Recommended)

1. Start the server with `npm run dev`
2. Note the port shown (e.g., `Ready on http://127.0.0.1:8790`)
3. In Claude Desktop, go to Settings → Connectors → Add Custom MCP Server
4. URL: `http://127.0.0.1:<PORT>/mcp` (replace `<PORT>` with the noted port)
5. The tools `list_notes`, `get_note`, `create_note` and `delete_note` should appear

**Test the tools in Claude:**

- **`list_notes`**: No parameters → expect a list of note keys/IDs
- **`get_note`**: Takes a required `id` parameter → expect the note text and metadata
- **`create_note`**: Takes required `id` and `text` parameters → expect confirmation and stored note
- **`delete_note`**: Takes required `id` parameter → expect deletion confirmation (marked destructive)

### Alternative: Use workers.dev URL (Recommended for stability)

After deploying, configure Claude Desktop with:

```
https://<your-subdomain>.workers.dev/mcp
```

This URL never changes, even if you restart the local server.

### Via ChatGPT (if supported)

1. Connect your MCP server URL in ChatGPT's custom connector settings
2. Available tools: `list_notes`, `get_note`, `create_note`, `delete_note`
3. Test each tool and verify responses

### Via curl (if Bash is allowed)

```bash
# Test list_notes
curl -s -X POST http://127.0.0.1:<PORT>/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"list_notes"}}'

# Test get_note
curl -s -X POST http://127.0.0.1:<PORT>/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_note","arguments":{"id":"note-1"}}}'

# Test create_note
curl -s -X POST http://127.0.0.1:<PORT>/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"create_note","arguments":{"id":"note-1","text":"Hello Stockroom"}}}'

# Test delete_note
curl -s -X POST http://127.0.0.1:<PORT>/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"delete_note","arguments":{"id":"note-1"}}}'
```

## 🌐 How to Deploy

```bash
npm run deploy
```

or

```bash
npx cf deploy
```

This publishes your worker to Cloudflare's global network. After deployment:

- **URL**: `https://<your-subdomain>.workers.dev` (e.g., `https://learn-mcp-step-02.suhail-worker.workers.dev`)
- **MCP endpoint**: `https://<your-subdomain>.workers.dev/mcp`
- **Stable URL**: This URL remains the same across restarts and redeployments

**Deployment output includes**:
- `https://learn-mcp-step-02.suhail-worker.workers.dev` (step-specific URL)
- `https://suhail-worker.workers.dev` (account-level subdomain)

## 📱 Client Connection Summary

| Client | Connection URL | Notes |
|--------|---------------|-------|
| **Claude Desktop** | `http://127.0.0.1:<PORT>/mcp` OR `https://<subdomain>.workers.dev/mcp` | Port changes each local restart; workers.dev URL is stable |
| **ChatGPT** | Custom MCP connector URL | Depends on ChatGPT's MCP support |
| **MCP Inspector** | `npx @modelcontextprotocol/inspector http://127.0.0.1:<PORT>/mcp` OR `npx @modelcontextprotocol/inspector https://<subdomain>.workers.dev/mcp` | Good for debugging tool responses |
| **Direct curl** | `curl -X POST http://127.0.0.1:<PORT>/mcp -H "Content-Type: application/json" -d '...'` | For API testing without a client |

## ⚠️ Important Notes

- **Port stability**: `cf dev` assigns a random port each session. Use the deployed workers.dev URL for stable client connections.
- **No auth**: This server has no authentication yet (as specified for Step 02).
- **Stateless design**: Each request gets a fresh `McpServer` instance - no state is kept between requests. Notes are stored in Workers KV, a key-value store every copy can read.
- **KV eventual consistency**: A write can take up to a minute to reach other regions. This is fine for notes but business data moves to Postgres in step 5.
- **MCP protocol**: The server uses Streamable HTTP at `/mcp` with JSON-RPC 2.0 format.
- **This README.md belongs to the bootcamp**: Do not modify the step's README.md - learner write-ups go in NOTES.md.

## 📸 Screenshots

Here are the key screenshots from testing this step:

| Screenshot | Description |
|------------|-------------|
| `claude_MCP.PNG` | MCP server connection and overview in Claude Desktop |
| `claude_tools_list.PNG` | `list_notes` tool showing notes |
| `claude_tools_get.PNG` | `get_note` tool showing a note's content |
| `claude_tools_create.PNG` | `create_note` tool showing successful creation |
| `claude_tools_delete.PNG` | `delete_note` tool showing deletion confirmation |

![MCP Server](claude_MCP.PNG)
![List Notes](claude_tools_list.PNG)
![Get Note](claude_tools_get.PNG)
![Create Note](claude_tools_create.PNG)
![Delete Note](claude_tools_delete.PNG)

## 📚 Learn More

- **MCP Specification**: https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro
- **Cloudflare Workers**: https://developers.cloudflare.com/workers
- **Workers KV**: https://developers.cloudflare.com/kv/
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

*This file was written as part of the CCDV-F Bootcamp Step 02. Learner reflections, test results, and personal notes should be added here. The bootcamp's README.md remains unchanged.*

## Practice Answers

<details>
<summary>Open the answers only after you have answered all fifteen</summary>

**1. B.** Annotations tell the host about side effects, and hosts use them for confirmation prompts. (A) relies on a word match that hosts don't use, (C) is a request the model may ignore, and (D) shows the damage only after it's done. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**2. A.** The coordinator answers a quick question in the project conversation and sends new work to a thread, telling you which. (B) and (C) misdescribe that routing, and (D) is false: unrelated tasks in one message become separate threads. *These app details were checked against Anthropic's docs in December 2026, and the app's names may change.* *Domain 3, Claude Code (3.1 Claude Code Operation). Read:* [12.6 Many sessions at once: a coordinator, threads and side chats](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/many-sessions/)

**3. C.** Small, paged results keep the model's context for the conversation. (A) caps the size but still sends full text and hides older notes, (B) speeds up the server but returns the same large result, and (D) trims a little formatting while every note's full text still fills the context. *Domain 6, Prompt and Context Engineering (6.1 Context Management for Long-Running Sessions). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**4. D.** Any copy of the Worker may answer the next call, so state must live in a store every copy can read, here Workers KV. (A), (B) and (C) describe behaviour Workers don't have. *Domain 8, Tools and MCP (8.2 MCP Server Development and Integration). Read:* [17.4 What if a different copy answers the next call?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/stateless-servers/)

**5. A.** A clear, recoverable error says what happened and what to do next. (B) gives the model nothing to act on, (C) dresses the problem up as a normal answer, so the model can't tell a wrong ID from an empty notebook, and (D) treats a tool result as a transport failure. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [17.3 What should a tool say when it fails?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/errors-that-say-what-to-do-next/)

**6. B.** With one tool, a harmless list call and a delete share one schema and one set of annotations, so the host can't treat them differently. (A) invents a limit that neither the protocol nor the clients set, (C) is false, because caching is up to the handler, not to how tools are split, and (D) is not true either. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**7. D.** Structured content gives code something reliable to read, and the text summary keeps the answer readable. (A) builds a fragile parser, (B) makes people read JSON, and (C) drops the readable summary. *Domain 6, Prompt and Context Engineering (6.3 Structured Output and Defensive Parsing). Read:* [14.4 Data models and schemas](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/data-models-and-schemas/)

**8. A.** You can't stop a model from reading text, so you label it as data and limit what any instruction can make the server do. (B) is a keyword filter that's easy to bypass, (C) removes formatting but leaves the plain-text instruction in place, and (D) is not a guarantee. *Domain 7, Security and Safety (7.1 Prompt Injection and Jailbreak Defense). Read:* [17.7 What if a record tells the AI what to do?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/untrusted-output/)

**9. C.** KV trades consistency for fast reads, which suits notes. (A) and (B) invent causes, and (D) is wrong, because the value does arrive everywhere, just not instantly. *Domain 1, Agents and Workflows (1.1 Architecture and Runtime Selection). Read:* [17.4 What if a different copy answers the next call?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/stateless-servers/)

**10. D.** A specific brief with a check and a plan to review keeps the change small and verifiable. (A) still leaves the goal vague, (B) removes the plan you'd review, and (C) lets the author judge its own change after it is made. *Domain 3, Claude Code (3.1 Claude Code Operation). Read:* [12.3 Permissions, and plan before you act](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/permissions-and-plan/)

**11. A.** When a client finds tools by searching for the user's words, the name and the opening of the description are the search keys. (B) puts the burden on every user in every chat, and still leaves the search with nothing to match, (C) cuts features without fixing the cause, since the search still won't match `render_view`, and (D) uses a side-effect hint for ranking, which is not what annotations do. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**12. C.** A tight schema turns a vague argument into a short list the model can see, and a bad value fails early with a clear message. (A) keeps guessing in the handler, where every new phrase is another bug, (B) throws away a feature users need instead of describing it properly, and (D) lists the allowed values only in the tool's description, to keep the schema flexible for values added later. *Domain 6, Prompt and Context Engineering (6.3 Structured Output and Defensive Parsing). Read:* [14.5 What a schema holds, and what it lets through](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/schema-rules/)

**13. D.** These are one job split three ways; one tool with a structured result saves calls and context. (A) keeps three round trips and asks the descriptions to make up for the design; (B) makes the problem worse, with even more calls for one answer; and (C) opens a hole: a free expression from the model is close to letting it write queries. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**14. C.** `openWorldHint` says the tool talks to things outside the server's own world, which is separate from whether it writes. (A) reads "open world" as "writes data", but it means the tool reaches outside services; (B) confuses a changing answer with a side effect; reading a changing value is still read-only; and (D) describes what a person might do with the answer, not what the tool itself changes. *Domain 8, Tools and MCP (8.1 Tool Design and Response Shaping). Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**15. B.** One schema gives the type, the run-time check and the JSON Schema, so they can't drift apart. (A) trusts every client to validate, which the server can't rely on; (C) starts from a type that disappears at run time; the bootcamp gets the type from the schema; and (D) catches the drift after it happens and still leaves three things to maintain. *Domain 6, Prompt and Context Engineering (6.3 Structured Output and Defensive Parsing). Read:* [14.4 Data models and schemas](https://agentfactory.panaversity.org/building-ai-workers/structuring-programs/schema-rules/)

</details>