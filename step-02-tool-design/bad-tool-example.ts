// Deliberately badly designed tool version for comparison
// This demonstrates what NOT to do in MCP tool design

import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

function badCreateNoteServer() {
  const server = new McpServer({
    name: "learn-mcp-bad-example",
    version: "1.0.0",
  });

  // ANTI-PATTERN: Vague name that doesn't say what it does
  server.registerTool(
    "noteTool", // Vague: doesn't say create, doesn't say note, no action verb
    {
      // ANTI-PATTERN: Loose schema - no constraints, no required fields,
      // no length limits, no type enforcement
      inputSchema: {
        // Nothing specified - anything goes
      },
      // ANTI-PATTERN: No description at all
      // No readOnlyHint, no destructiveHint
    },
    async ({ note, key, content, action }) => {
      // ANTI-PATTERN: No input validation - uses arguments directly
      // without checking if they exist or are valid
      return {
        content: [{
          type: "text",
          text: `Note processed: ${note} - ${key}: ${content} - ${action}`,
        }],
        // ANTI-PATTERN: No isError flag - if something goes wrong, it just returns text
      };
    }
  );

  return server;
}

export default {
  fetch(request, env, ctx) {
    return badCreateNoteServer()(request, env, ctx);
  },
} satisfies ExportedHandler;
