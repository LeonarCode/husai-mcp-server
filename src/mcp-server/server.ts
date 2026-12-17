import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runTool } from "../lib/tool-result.js";
import {
  getDestinationInput,
  listDestinationsInput,
} from "../models/destination.model.js";
import {
  createDraftInput,
  getPostInput,
  listPostsInput,
  searchPostsInput,
  updateDraftInput,
} from "../models/post.model.js";
import { destinationService } from "../services/destination.service.js";
import { postService } from "../services/post.service.js";
import { getVisualBriefInput, listVisualBriefsInput } from "../models/brief.model.js";
import { briefService } from "../services/brief.service.js";

const READ = { readOnlyHint: true } as const;
const CREATE = { readOnlyHint: false, destructiveHint: false } as const;
const UPDATE = { readOnlyHint: false, destructiveHint: true } as const;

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
      annotations: READ,
    },
    async ({ name }) => ({
      content: [{ type: "text", text: `Hello ${name}, gumagana ang husai-mcp-server!` }],
    }),
  );

  // ---------- Destinations ----------
  server.registerTool(
    "list_destinations",
    {
      title: "List destinations",
      description: "List tourist destinations, optionally filtered by name or location.",
      inputSchema: listDestinationsInput.shape,
      annotations: READ,
    },
    ({ keyword }) => runTool(() => destinationService.list(keyword)),
  );

  server.registerTool(
    "get_destination",
    {
      title: "Get destination",
      description: "Get one destination including its posts.",
      inputSchema: getDestinationInput.shape,
      annotations: READ,
    },
    ({ id }) => runTool(() => destinationService.get(id)),
  );

  // ---------- Posts ----------
  server.registerTool(
    "search_posts",
    {
      title: "Search posts",
      description: "Search posts by keyword in the title or content.",
      inputSchema: searchPostsInput.shape,
      annotations: READ,
    },
    ({ keyword, limit }) => runTool(() => postService.search(keyword, limit)),
  );

  server.registerTool(
    "list_posts",
    {
      title: "List posts",
      description: "List content posts, optionally by status or destination.",
      inputSchema: listPostsInput.shape,
      annotations: READ,
    },
    ({ status, destination_id, limit }) =>
      runTool(() => postService.list({ status, destinationId: destination_id, limit })),
  );

  server.registerTool(
    "get_post",
    {
      title: "Get post",
      description: "Get one post including its status and destination.",
      inputSchema: getPostInput.shape,
      annotations: READ,
    },
    ({ id }) => runTool(() => postService.get(id)),
  );

  server.registerTool(
    "create_draft",
    {
      title: "Create draft",
      description: "Create a new draft post for a destination.",
      inputSchema: createDraftInput.shape,
      annotations: CREATE,
    },
        ({ destination_id, title, content, plannedDate }) =>
      runTool(() =>
        postService.createDraft({ destinationId: destination_id, title, content, plannedDate }),
      ),
  );

  server.registerTool(
    "update_draft",
    {
      title: "Update draft",
      description: "Update the title or content of a draft. Only drafts can be edited.",
      inputSchema: updateDraftInput.shape,
      annotations: UPDATE,
    },
    ({ id, title, content }) => runTool(() => postService.updateDraft({ id, title, content })),
  );
    // ---------- Visual Briefs ----------
  server.registerTool(
    "list_visual_briefs",
    {
      title: "List visual briefs",
      description:
        "List the available Visual Briefs (creative direction for promotional images and content) and the subjects each one applies to. Call this FIRST whenever the user wants a promotional image, poster or social post, then choose the brief whose applicability matches the subject.",
      inputSchema: listVisualBriefsInput.shape,
      annotations: READ,
    },
    ({ keyword }) => runTool(() => briefService.list(keyword)),
  );

  server.registerTool(
    "get_visual_brief",
    {
      title: "Get visual brief",
      description:
        "Get the full text of one Visual Brief. Follow it when creating the image: use the photos the user uploaded in this chat as the authentic subject references, preserve the real subject's appearance, and apply the brief's palette, treatment, layout and constraints. Do not ask the user to paste the brief.",
      inputSchema: getVisualBriefInput.shape,
      annotations: READ,
    },
    ({ id }) => runTool(() => briefService.get(id)),
  );

  return server;
}