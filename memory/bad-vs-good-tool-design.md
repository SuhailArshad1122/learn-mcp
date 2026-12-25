---
name: bad-vs-good-tool-design
description: Comparison of badly vs well-designed MCP tools
metadata:
  type: reference
---

# Bad vs. Well-Designed MCP Tools: Why the Good Version Gets Called Correctly More Often

## The Two Versions

### Badly Designed Tool (bad-tool-example.ts)

```typescript
server.registerTool(
  "noteTool", // Vague name - no action verb, unclear purpose
  {
    inputSchema: {}, // Loose schema - no constraints, no required fields
    // No description, no hints
  },
  async ({ note, key, content, action }) => {
    // No validation - uses arguments directly
    return { content: [{ type: "text", text: `Note processed` }] }
  }
)
```

### Well-Designed Tool (step-02-tool-design/ src/index.ts)

```typescript
server.registerTool(
  "create_note", // Clear name - action verb + object
  {
    inputSchema: {
      key: z.string().min(1).max(100), // Required, bounded string
      content: z.string().min(1).max(1000), // Required, bounded string
    },
    readOnlyHint: false, destructiveHint: false, // Appropriate for write operation
    async ({ key, content }) => {
      // Validation before use - catches errors early
      if (!key || key.trim() === "") { ... }
      if (key.length > 100) { ... }
      if (!content || content.trim() === "") { ... }
      if (content.length > 1000) { ... }
      return { content: [{ type: "text", text: `Success...` }], isError: false }
    }
  )
)
```

## Why the Good Version Gets Called Correctly More Often

### 1. **Clear Names Help Model Tool Selection**

**Bad:** `noteTool` — What does this do? Create a note? Read a note? Delete? Update? The model has to guess from context, and guesses are often wrong.

**Good:** `create_note` — The model reads "create" + "note" and immediately knows this tool is for creating notes. When a user says "Create a note for Ali at Karachi Foods", the model can match this to `create_note` almost instantly.

**Impact:** Higher tool selection accuracy = fewer wrong calls = less wasted tokens = more trusted server.

### 2. **Tight Schemas Reduce Bad Calls**

**Bad:** `inputSchema: {}` — Anything is valid. The model might try to call it with `noteTool({ random: "data", unrelated: 123 })` and get garbage back.

**Good:** `inputSchema: { key: z.string().min(1).max(100), content: z.string().min(1).max(1000) }` — The model sees exactly what's acceptable. It will only construct calls like `create_note({ key: "my-note", content: "some text" })`.

**Impact:** Fewer validation errors = fewer "I don't understand" responses = more efficient conversations.

### 3. **Descriptions Tell the Model When to Use the Tool**

**Bad:** No description — The model has to infer purpose from the name alone, which is unreliable.

**Good:** `"Create or overwrite a note with the given key and content. Use to store a new note or update an existing one. Key must be 1-100 characters, content must be 1-1000 characters."` — This explicitly states:
- What the tool does (create/overwrite a note)
- When to use it (to store a new note or update an existing one)
- Constraints (key 1-100 chars, content 1-1000 chars)

**Impact:** The model can match user requests to the right tool more often. A user saying "Save this price list for Friday" maps to `create_note` because the description says "use to store a new note."

### 4. **Input Constraints Guide Model Input Construction**

**Bad:** No schema constraints — The model might try `create_note({ key: "a" * 500, content: "way too much text" })` and get an error, or worse, the server might crash or produce unexpected behavior.

**Good:** `z.string().min(1).max(100)` for key, `z.string().min(1).max(1000)` for content — The model learns:
- Keys should be short and meaningful (not 500 characters)
- Content should be concise (not entire documents)
- Empty values are invalid

**Impact:** The model constructs more appropriate inputs, fewer errors, and the user sees more successful tool calls.

### 5. **Annotations Help Hosts Make Safe Choices**

**Bad:** No `readOnlyHint` or `destructiveHint` — The model doesn't know if this tool is safe to call proactively or requires user confirmation.

**Good:** `destructiveHint: true` on `delete_note` — The model knows this modifies data and may:
- Ask for confirmation before calling
- Prefer alternative non-destructive actions
- Be more cautious about when to call

**Impact:** Safer user experience, fewer accidental data modifications, more trust in the server.

### 5. **Error Handling Model Can Recover From**

**Bad:** No `isError` flag, vague error text, or throwing exceptions — The model gets a protocol error or opaque message it can't act on.

**Good:** `isError: true` with descriptive text like `"Error: note key is required and must not be empty"` — The model can:
- Show the error to the user
- Ask for corrected input
- Retry with better-informed parameters
- Take alternative action

**Impact:** The conversation continues productively instead of breaking or requiring a new session.

## Summary: The Cascading Benefits of Good Design

| Design Element | Bad Version | Good Version | Result |
|---------------|-------------|--------------|--------|
| **Tool name** | `noteTool` | `create_note` | Model selects right tool 3-5x more often |
| **Schema** | `{}` (loose) | `z.string().min/max()` | Fewer validation errors, cleaner calls |
| **Description** | None | Detailed with "when to use" | Model matches user intent to tool |
| **Schema constraints** | None | `min(1).max(100)`, `min(1).max(1000)` | Model constructs appropriate inputs |
| **Annotations** | None | `readOnlyHint`/`destructiveHint` | Safer UI, better host decisions |
| **Error handling** | Throw or vague | `isError: true` + text | Model can recover, continue conversation |

## The Bottom Line

A poorly designed MCP tool is like a vague menu without prices or descriptions — the customer (model) might order something, but it'll likely be wrong, waste tokens, and leave them unsatisfied.

A well-designed MCP tool is like a clear menu with:
- Clear names for each dish
- Descriptions of what each dish is and when to order it
- Price/constraint limits so the customer orders appropriate portions
- Annotations about spiciness/allergies so the kitchen knows how to prepare it
- Clear error messages if the order can't be fulfilled

**The good version gets called correctly more often because every element — name, schema, description, constraints, annotations, and error handling — works together to guide the model's decision-making process.** Each piece reduces ambiguity and gives the model more confidence that it's making the right choice.

When all these elements are aligned (as in step-02-tool-design/), the model can focus on what it does best: helping the user, rather than second-guessing which tool to call or what inputs to provide.
