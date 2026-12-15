import "dotenv/config";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMcpServer } from "./mcp-server/server.js";

const server = createMcpServer();
await server.connect(new StdioServerTransport());

// Stdio: stderr lang ang pwedeng gamitin pang-log. Huwag console.log.
console.error("husai-mcp-server running (stdio)");