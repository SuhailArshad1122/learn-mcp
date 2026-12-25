---
name: step-02-notes-toolset
description: Replaced demo tools with notes toolset using Workers KV
metadata:
  type: project
---

Replaced the demo `greet`/`get_time` tools in step-02-tool-design/ with a complete notes toolset:

**Four new tools added to `src/index.ts`:**

1. **`list_notes`** - Lists all notes in KV store (empty input, returns up to 50 key names)
2. **`get_note`** - Retrieves a specific note by key (validates key 1-100 chars)
3. **`create_note`** - Creates/overwrites a note (key 1-100 chars, content 1-1000 chars)
4. **`delete_note`** - Deletes a note by key (returns error if key doesn't exist)

**KV Namespace:**
- Bound as `NOTES: learn-mcp-step-02-notes` in `cloudflare.config.ts`
- Created with: `cf kv namespaces create learn-mcp-step-02-notes`
- Used instead of Worker memory for persistence across restarts and consistency across Worker copies

**Input schema design:**
- All tools use precise Zod 4 validation
- Key: `min(1).max(100)`, Content: `min(1).max(1000)`
- Error handling: structured error text via `isError: true` instead of throwing

**Why KV over memory:**
- KV persists across Worker restarts and redeploys
- KV is shared across all Worker instances (consistent data for all users)
- Worker memory is per-execution instance (lost on cold start, differs between isolates, causes data leaks in multi-tenant setups)

**Tool descriptions tell the model when to use each:**
- `list_notes`: "List all notes... before creating or deleting"
- `get_note`: "Retrieve a specific note by its key. Provide the exact note key"
- `create_note`: "Create or overwrite a note... Key must be 1-100 characters, content must be 1-1000 characters"
- `delete_note`: "Delete a note by its key. Providing a key of a non-existent note returns an error — no data is lost."
