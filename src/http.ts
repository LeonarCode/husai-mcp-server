import "dotenv/config";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpServer } from "./mcp-server/server.js";

const PORT = Number(process.env.PORT) || 3000;

const app = createMcpExpressApp();

// Stateless: bagong server + transport kada request
app.post("/mcp", async (req, res) => {
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

  res.on("close", () => {
    transport.close();
    server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: { code: -32603, message: "Internal server error" },
        id: null,
      });
    }
  }
});

// Stateless mode: GET at DELETE ay hindi supported
const notAllowed = (_req: unknown, res: { status: (code: number) => { json: (body: unknown) => void } }) => {
  res.status(405).json({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null,
  });
};
app.get("/mcp", notAllowed);
app.delete("/mcp", notAllowed);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, (error?: Error) => {
  if (error) throw error;
  console.log(`husai-mcp-server (HTTP) running on http://localhost:${PORT}/mcp`);
});