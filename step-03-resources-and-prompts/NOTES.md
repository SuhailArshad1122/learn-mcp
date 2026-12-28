# Step 03: Resources and Prompts - NOTES.md

## What I built

Deployed `learn-mcp-step-03` to Cloudflare Workers at:
<https://learn-mcp-step-03.suhail-worker.workers.dev>

The server provides three MCP primitives over streamable HTTP at `/mcp`:

### Tools (model-controlled — 4 registered)

| Tool | Purpose | Key details |
|------|---------|-------------|
| `list_notes` | List all note keys | `readOnlyHint: true`, no params needed |
| `get_note` | Retrieve a note by key | Requires `key: string (1-100)`, `readOnlyHint: true` |
| `create_note` | Create/overwrite a note | Validates key (1-100 chars) and content (1-1000 chars) |
| `delete_note` | Delete a note by key | Has `destructiveHint: true` annotation |

### Resources (app/user-controlled — 2 registered)

| Resource | URI template | Purpose | Key details |
|----------|-------------|---------|-------------|
| `resources/list` | `note://{key}` | List all available note resources | Returns `note://{key}` URIs for each stored note |
| `resources/read` | `note://{key}` | Read a specific note by key | Accepts `key` param, returns note text content |

**These are NOT model-controlled.** The host/CLIENT calls `resources/list` to discover URIs, then the user clicks/attaches `note://{key}` URIs to conversations. The model can reference them but does not invoke them directly.

### Prompt (user-controlled — 1 registered)

| Prompt | Trigger | Purpose | Key details |
|--------|---------|---------|-------------|
| `summarize_notes` | Slash command: `/summarize_notes` | Summarize stored notes, optionally filtered by tag | Optional `tag` parameter; returns `messages` array for the prompt template |

**This is NOT model-controlled.** The user triggers it via slash command. It returns structured `messages` that the host presents as a conversation turn, asking the model to summarize themes/topics from the notes.

---

## How to attach a note as a resource in Claude Code

### 1. First, create some notes using the tools

```text
> 🧭 Starting a new thread for step-03 in your bootcamp Claude project

# Create a note
create_note({"key": "meeting-notes-01", "content": "Discussed MCP primitives: tools, resources, and prompts. Tools are model-controlled actions."})

# Create another note
create_note({"key": "design-notes", "content": "Resource URI template: note://{key}. Prompts are user-triggered via slash commands."})
```

### 2. List the available resources

```text
resources/list()
```

This returns URIs like:
- `note://meeting-notes-01`
- `note://design-notes`

### 3. Attach a note as a resource to your conversation

In Claude Code, you can now reference these notes by their URIs. The host will display the resource content alongside the conversation. To use a note's content:

- The URI `note://meeting-notes-01` can be attached as context in the chat
- Claude can reference this URI when formulating responses
- The `resources/read` handler will return the full note text when the URI is resolved

### 4. Run the summarize_notes prompt

```text
/summarize_notes

# Or with a tag filter:
/summarize_notes({"tag": "design"})
```

This triggers the prompt, which returns a user message with a summary template asking the model to summarize the notes. The prompt will include all note keys and content snippets, or filter by the optional `tag` argument.

---

## How to check with MCP Inspector if resources/prompts aren't showing

### 1. Start the MCP Inspector

```text
mcp inspector <worker-url>
```

Example:
```text
mcp inspector https://learn-mcp-step-03.suhail-worker.workers.dev/mcp
```

### 2. Inspect what's available

The MCP Inspector will show three sections:

**Tools panel** — should show 4 tools: `list_notes`, `get_note`, `create_note`, `delete_note`
- These are model-controlled and should always appear

**Resources panel** — should show 2 resources: `resources/list` and `resources/read`
- If resources are missing, check:
  - The `resources/list` and `resources/read` are registered with `server.registerTool()` (they are, per the code)
  - The `note://{key}` URI template is correctly formatted
  - KV has data (create notes first via `create_note`)

**Prompts panel** — should show 1 prompt: `summarize_notes`
- If prompts are missing, check:
  - The `summarize_notes` is registered with `server.registerTool()` (it is, per the code)
  - The `tag` parameter schema is `z.object({ tag: z.string().optional() })` (it is)
  - The prompt returns `messages` array, not `content` (it does)

### 3. Troubleshooting missing resources/prompts

If `resources/list` or `summarize_notes` don't appear in the inspector:

1. **Verify the Worker is deployed**: Visit `https://learn-mcp-step-03.suhail-worker.workers.dev/mcp` in a browser — should show MCP capabilities JSON
2. **Check KV has data**: Resources list notes; if KV is empty, `resources/list` will return an empty list (not an error)
3. **Inspect the init response**: In the MCP Inspector, check the `initialize` response to confirm all 7 features (4 tools + 2 resources + 1 prompt) are advertised
4. **Re-deploy if needed**: Run `cf deploy` again after any code changes

### 4. Expected MCP Inspector output

```
Tools:
- list_notes (readOnlyHint: true)
- get_note (readOnlyHint: true, key: string)
- create_note (key: string, content: string)
- delete_note (destructiveHint: true, key: string)

Resources:
- resources/list (readOnlyHint: true) → note://{key} URIs
- resources/read (readOnlyHint: true) → note://{key} content

Prompts:
- summarize_notes (tag: optional string)
```

---

## Reflection

**What I learned**: The three MCP primitives serve distinct purposes:
- **Tools** are model-controlled CRUD actions (list, get, create, delete notes)
- **Resources** are app/user-controlled context via `note://{key}` URIs (list and read notes for display)
- **Prompts** are user-triggered slash commands (`/summarize_notes`) for canned workflows

**What was hard**: The `await` inside `keyNames.map(...)` caused esbuild transform errors in production. Fixed by using `Promise.all()` with an async map pattern — a good reminder that KV operations must be batched carefully in the Workers runtime.

**What I will learn next**: How `list-changed` notifications work on the `subscriptions/listen` stream, and how resources/prompts integrate with MCP app widgets in later steps (step 09+).

**Completed actions**: Updated NOTES.md with summary of Alpha-001 notes and test-note creation via MCP create_note tool.

---

## 📸 Screenshots

- **Claude**: [Add screenshot showing tools, resources, and prompt working in Claude]
- **ChatGPT**: [Add screenshot showing resources/prompts working in ChatGPT, or note if not yet supported]

---

## 📚 References

- [MCP: Resources](https://modelcontextprotocol.io/specification/2026-07-28/server/resources)
- [MCP: Prompts](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts)
- [MCP: Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [build-mcp-server skill](https://agentfactory.panaversity.org/)
- [The AI Agent Factory, Chapter 20: Skills](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/skills-that-travel-with-the-server/)
