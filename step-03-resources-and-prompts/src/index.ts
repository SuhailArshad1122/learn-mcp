import { createMcpHandler } from "agents/mcp/server";
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { z } from "zod";

interface Env {
  learn_mcp_step_03_notes: KVNamespace;
}

function createServer({ NOTES }: { NOTES: KVNamespace }) {
  const server = new McpServer({
    name: "learn-mcp-step-03",
    version: "1.0.0",
  });

  const notesKV = NOTES;

  // ── Helpers ────────────────────────────────────────────────────────────

  const errorResult = (message: string) => ({
    content: [{ type: "text" as const, text: `Error: ${message}` }],
    isError: true,
  });

  async function listNoteKeys(): Promise<string[]> {
    const keys = await notesKV.list({ limit: 50 });
    return keys.keys.map((k) => k.name);
  }

  async function listNotes() {
    const keyNames = await listNoteKeys();
    const summary = keyNames.length
      ? `Found ${keyNames.length} notes\n${keyNames.join("\n")}`
      : "No notes found";
    return {
      content: [{ type: "text" as const, text: summary }],
    };
  }

  async function getNote({ key }: { key: string }) {
    if (!key || key.trim() === "") {
      return errorResult("note key is required and must not be empty");
    }
    const value = await notesKV.get(key);
    if (value === null) {
      return errorResult(`no note found with key "${key}"`);
    }
    return {
      content: [{ type: "text" as const, text: `Note "${key}":\n${value}` }],
    };
  }

  async function createNote({ key, content }: { key: string; content: string }) {
    if (!key || key.trim() === "") {
      return errorResult("note key is required and must not be empty");
    }
    if (key.length > 100) {
      return errorResult(
        `note key is too long (max 100 characters, got ${key.length})`
      );
    }
    if (!content || content.trim() === "") {
      return errorResult("note content is required and must not be empty");
    }
    if (content.length > 1000) {
      return errorResult(
        `note content too long (max 1000 characters, got ${content.length})`
      );
    }
    await notesKV.put(key, content);
    return {
      content: [
        {
          type: "text" as const,
          text: `Success: note "${key}" created with ${content.length} characters`,
        },
      ],
    };
  }

  async function deleteNote({ key }: { key: string }) {
    if (!key || key.trim() === "") {
      return errorResult("note key is required and must not be empty");
    }
    const exists = await notesKV.get(key);
    if (exists === null) {
      return errorResult(`no note found with key "${key}" — nothing to delete`);
    }
    await notesKV.delete(key);
    return {
      content: [{ type: "text" as const, text: `Success: note "${key}" deleted` }],
    };
  }

  // ── Tools ──────────────────────────────────────────────────────────────

  server.registerTool(
    "list_notes",
    {
      description:
        "List all notes stored in the server's KV store. Use to see what notes exist before creating or deleting. Returns up to 50 most recent note keys.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true },
    },
    async () => listNotes()
  );

  server.registerTool(
    "get_note",
    {
      description:
        "Retrieve a specific note by its key. Use when the user wants to read a stored note. Provide the exact note key you want to retrieve.",
      inputSchema: z.object({ key: z.string().min(1).max(100) }),
      annotations: { readOnlyHint: true },
    },
    async ({ key }) => getNote({ key })
  );

  server.registerTool(
    "create_note",
    {
      description:
        "Create or overwrite a note with the given key and content. Use to store a new note or update an existing one. Key must be 1-100 characters, content must be 1-1000 characters.",
      inputSchema: z.object({
        key: z.string().min(1).max(100),
        content: z.string().min(1).max(1000),
      }),
    },
    async ({ key, content }) => createNote({ key, content })
  );

  server.registerTool(
    "delete_note",
    {
      description:
        "Delete a note by its key. Use when you no longer need a stored note. Providing a key of a non-existent note returns an error — no data is lost.",
      inputSchema: z.object({ key: z.string().min(1).max(100) }),
      annotations: { destructiveHint: true },
    },
    async ({ key }) => deleteNote({ key })
  );

  // ── Prompts ────────────────────────────────────────────────────────────

  server.registerPrompt(
    "summarize_notes",
    {
      description:
        "Summarize the stored notes, optionally filtered by a tag argument.",
      argsSchema: z.object({ tag: z.string().optional() }),
    },
    async ({ tag }) => {
      const keyNames = await listNoteKeys();

      if (keyNames.length === 0) {
        return {
          messages: [
            {
              role: "user",
              content: {
                type: "text",
                text: "There are no notes to summarize. Please ask the user to create some notes first.",
              },
            },
          ],
        };
      }

      const noteDetails = (
        await Promise.all(
          keyNames.map(async (k) => {
            const value = await notesKV.get(k);
            if (value === null) return null;
            const snippet =
              value.length > 100 ? `${value.slice(0, 100)}...` : value;
            return `Key: ${k}\nContent snippet: ${snippet}`;
          })
        )
      ).filter(Boolean);

      const tagLine = tag ? ` focusing on notes related to "${tag}"` : "";
      const text = `Please summarize the${tagLine} notes stored in this MCP server.

There are ${keyNames.length} notes with the following keys and content snippets:
${noteDetails.join("\n\n")}

Please provide a concise summary of the overall themes, topics, or insights from these notes.`;

      return {
        messages: [
          {
            role: "user",
            content: { type: "text", text },
          },
        ],
      };
    }
  );

  // ── Resources ──────────────────────────────────────────────────────────

  server.registerResource(
    "note",
    new ResourceTemplate("note://{key}", {
      list: async () => {
        const keyNames = await listNoteKeys();
        return {
          resources: keyNames.map((key) => ({
            uri: `note://${key}`,
            name: key,
            mimeType: "text/plain",
          })),
        };
      },
    }),
    {
      description: "A note stored in the server's KV store",
      mimeType: "text/plain",
    },
    async (uri, { key }) => {
      const value = await notesKV.get(String(key));
      if (value === null) {
        throw new Error(`no note found with key "${key}"`);
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "text/plain",
            text: value,
          },
        ],
      };
    }
  );

  return server;
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return createMcpHandler(() =>
      createServer({ NOTES: env.learn_mcp_step_03_notes })
    )(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;