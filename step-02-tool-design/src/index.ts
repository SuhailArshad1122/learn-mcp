import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

interface Env {
  learn_mcp_step_02_notes: KVNamespace;
}

function createServer({ NOTES }: { NOTES: KVNamespace }) {
  const server = new McpServer({
    name: "learn-mcp-step-02",
    version: "1.0.0",
  });

  const notesKV = NOTES;

  async function listNotes() {
    const keys = await notesKV.list({ limit: 50 });
    const keysWithExpiry = keys.keys.map((k) => k.name);
    const summary = keysWithExpiry.length
      ? `Found ${keysWithExpiry.length} notes`
      : "No notes found";
    return {
      content: [
        {
          type: "text" as const,
          text: summary + "\n" + keysWithExpiry.join("\n"),
        },
      ],
    };
  }

  async function getNote({ key }: { key: string }) {
    if (!key || key.trim() === "") {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: note key is required and must not be empty",
          },
        ],
        isError: true,
      };
    }
    const value = await notesKV.get(key);
    if (value === null) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: no note found with key "${key}"`,
          },
        ],
        isError: true,
      };
    }
    return {
      content: [
        {
          type: "text" as const,
          text: `Note "${key}":\n${value}`,
        },
      ],
    };
  }

  async function createNote({ key, content }: { key: string; content: string }) {
    if (!key || key.trim() === "") {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: note key is required and must not be empty",
          },
        ],
        isError: true,
      };
    }
    if (key.length > 100) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: note key is too long (max 100 characters, got ${key.length})`,
          },
        ],
        isError: true,
      };
    }
    if (!content || content.trim() === "") {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: note content is required and must not be empty",
          },
        ],
        isError: true,
      };
    }
    if (content.length > 1000) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: note content too long (max 1000 characters, got ${content.length})`,
          },
        ],
        isError: true,
      };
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
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: note key is required and must not be empty",
          },
        ],
        isError: true,
      };
    }
    const exists = await notesKV.get(key);
    if (exists === null) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: no note found with key "${key}" — nothing to delete`,
          },
        ],
        isError: true,
      };
    }
    await notesKV.delete(key);
    return {
      content: [
        {
          type: "text" as const,
          text: `Success: note "${key}" deleted`,
        },
      ],
    };
  }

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

  return server;
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return createMcpHandler(() =>
      createServer({ NOTES: env.learn_mcp_step_02_notes })
    )(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;