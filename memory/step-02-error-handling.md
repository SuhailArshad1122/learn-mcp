---
name: step-02-error-handling
description: Error handling review - recoverable errors instead of throwing
metadata:
  type: project
---

Error handling in step-02-tool-design/ already correctly implements the pattern of returning recoverable error messages instead of throwing exceptions.

**Pattern**: All errors return `{ content: [{ type: "text", text: "..." }], isError: true }` instead of `throw new Error(...)`.

**Why this is correct per the 2026-07-28 MCP spec:**
- Models can read `isError: true` and the accompanying text message
- The model can decide whether to retry, show to user, or take alternative action
- Prevents MCP protocol errors and client crashes
- Standard pattern across all well-designed MCP servers

**Error scenarios handled:**

| Function | Error Scenario | Return Message |
|----------|---------------|----------------|
| `getNote` | Empty/invalid key | "Error: note key is required and must not be empty" |
| `getNote` | Key not found in KV | "Error: no note found with key "abc123"" |
| `createNote` | Empty key | "Error: note key is required and must not be empty" |
| `createNote` | Key too long (>100 chars) | "Error: note key is too long (max 100 characters, got 150)" |
| `createNote` | Empty content | "Error: note content is required and must not be empty" |
| `createNote` | Content too long (>1000 chars) | "Error: note content too long (max 1000 characters, got 1200)" |
| `deleteNote` | Empty key | "Error: note key is required and must not be empty" |
| `deleteNote` | Key not found in KV | "Error: no note found with key "abc123" — nothing to delete" |

**Example error flows:**

**Scenario 1: Read non-existent note**
```
User: "Read note abc123"
→ Model calls get_note({key: "abc123"})
→ Server: { content: [{type: "text", text: "Error: no note found with key "abc123""}], isError: true }
→ Model shows user: "I couldn't find a note with that key. Would you like to create it?"
```

**Scenario 2: Create note with invalid key**
```
User: "Create note with empty key"
→ Model calls create_note({key: "", content: "hello"})
→ Server: { content: [{type: "text", text: "Error: note key is required and must not be empty"}], isError: true }
→ Model prompts user: "Note key cannot be empty. What key would you like to use?"
```

**Scenario 3: Delete non-existent note**
```
User: "Delete note xyz789"
→ Model calls delete_note({key: "xyz789"})
→ Server: { content: [{type: "text", text: "Error: no note found with key "xyz789" — nothing to delete"}], isError: true, destructiveHint: true }
→ Model prompts (respecting destructiveHint): "I don't see a note with that key. Are you sure?"
```

**Strengths:**
✅ All errors use consistent `isError: true` pattern
✅ All errors include descriptive, actionable text
✅ No throwing — prevents crashes and protocol errors
✅ Validation before KV operations catches errors early
✅ Length information in errors helps user correct input
✅ Destructive operations have separate error path
✅ Error messages are specific and tell user exactly what's wrong

**Verdict**: Excellent error handling. Returns clear, recoverable error messages the model can act on without throwing. No changes needed.
