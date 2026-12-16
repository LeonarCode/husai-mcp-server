import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMcpServer } from "./mcp-server/server.js";

// Stdio: stdout ay para sa JSON-RPC lang, kaya walang dotenv dito. Stderr lang ang pang-log.
const server = createMcpServer();
await server.connect(new StdioServerTransport());

console.error("husai-mcp-server running (stdio)");