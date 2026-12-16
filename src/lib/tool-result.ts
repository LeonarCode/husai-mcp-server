import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { ServiceError } from "./errors.js";

/**
 * Binabalot ang service call bilang MCP tool result.
 * - Success  -> JSON text
 * - ServiceError -> isError result (nakikita ng AI ang message)
 * - Ibang error -> nilo-log sa stderr, generic message ang ibabalik
 */
export async function runTool<T>(fn: () => Promise<T>): Promise<CallToolResult> {
  try {
    const data = await fn();
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }
    console.error("Unexpected tool error:", error);
    return { content: [{ type: "text", text: "Internal error. Subukan ulit mamaya." }], isError: true };
  }
}