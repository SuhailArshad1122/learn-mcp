import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "1.0.0",
  });

  server.registerTool(
    "greet",
    {
      description: "Returns a greeting message",
      inputSchema: { name: z.string() },
    },
    async ({ name }) => ({
      content: [{ type: "text", text: `Hello, ${name}! Welcome to Stockroom's MCP server.` }],
    })
  );

  server.registerTool(
    "get_time",
    {
      description: "Returns current server time",
      inputSchema: { timezone: z.string().optional() },
    },
    async ({ timezone }) => ({
      content: [{
        type: "text",
        text: JSON.stringify({
          unix: Math.floor(Date.now() / 1000),
          iso: new Date().toISOString(),
          timezone: timezone ?? "UTC",
        }),
      }],
    })
  );

  return server;
}

export default {
  fetch(request, env, ctx) {
    return createMcpHandler(createServer)(request, env, ctx);
  },
} satisfies ExportedHandler;