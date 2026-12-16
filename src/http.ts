import "dotenv/config";
import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpServer } from "./mcp-server/server.js";

const PORT = Number(process.env.PORT) || 3000;
const API_KEY = process.env.MCP_API_KEY?.trim() ?? "";
const EXTRA_HOSTS = (process.env.ALLOWED_HOSTS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

// Tunnel mode (may ALLOWED_HOSTS) = public ang server, kaya kailangan ng API key.
if (EXTRA_HOSTS.length > 0 && !API_KEY) {
  console.error("MCP_API_KEY is required when ALLOWED_HOSTS is set.");
  process.exit(1);
}

const app = createMcpExpressApp({
  allowedHosts: ["localhost", "127.0.0.1", "[::1]", ...EXTRA_HOSTS],
});

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// Tinatanggap ang key mula sa Bearer header (Claude) O sa URL path (Gemini).
function isAuthorized(authorization: string | undefined, pathKey?: string): boolean {
  if (!API_KEY) return true; // local dev lang (walang tunnel)
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (token && safeEqual(token, API_KEY)) return true;
  if (pathKey && safeEqual(pathKey, API_KEY)) return true;
  return false;
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const pathKey = typeof req.params.key === "string" ? req.params.key : undefined;
  if (isAuthorized(req.headers.authorization, pathKey)) return next();
  res.status(401).json({
    jsonrpc: "2.0",
    error: { code: -32001, message: "Unauthorized" },
    id: null,
  });
}

// Stateless: bagong server + transport kada request.
// enableJsonResponse: plain JSON ang sagot (hindi SSE), para gumana sa tunnels na walang SSE.
async function handleMcpPost(req: Request, res: Response) {
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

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
}

// Stateless mode: GET at DELETE ay hindi supported
function notAllowed(_req: Request, res: Response) {
  res.status(405).json({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null,
  });
}

// Claude: Authorization: Bearer <key>
app.post("/mcp", requireAuth, handleMcpPost);
// Gemini: key nasa URL -> /mcp/<key>
app.post("/mcp/:key", requireAuth, handleMcpPost);

app.get(["/mcp", "/mcp/:key"], notAllowed);
app.delete(["/mcp", "/mcp/:key"], notAllowed);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// 127.0.0.1 lang: ang tunnel agent ang kumokonekta dito, hindi nakalantad sa LAN.
app.listen(PORT, "127.0.0.1", (error?: Error) => {
  if (error) throw error;
  console.log(`husai-mcp-server (HTTP) running on http://127.0.0.1:${PORT}/mcp`);
});