import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function createMcpServer() {
  const server = new McpServer({
    name: "husai-mcp-server",
    version: "1.0.0",
  });

  server.registerTool(
    "ping",
    {
      title: "Ping",
      description: "Test tool. Nagbabalik ng greeting para ma-check kung gumagana ang husai-mcp-server.",
      inputSchema: { name: z.string().describe("Pangalan na babatiin") },
    },
    async ({ name }) => ({
      content: [{ type: "text", text: `Hello ${name}, gumagana ang husai-mcp-server!` }],
    }),
  );

  return server;
}