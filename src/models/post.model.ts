import { z } from "zod";

export const POST_STATUSES = ["draft", "planned", "published"] as const;
export const postStatusSchema = z.enum(POST_STATUSES);
export type PostStatus = z.infer<typeof postStatusSchema>;

const id = z.number().int().positive().describe("ID ng post");

export const searchPostsInput = z.object({
  keyword: z.string().trim().min(2).max(50).describe("Word to search in post titles and content"),
  limit: z.number().int().min(1).max(20).default(10).describe("Max number of posts to return"),
});

export const listPostsInput = z.object({
  status: postStatusSchema.optional().describe("Optional filter: draft, planned, or published"),
  destination_id: z.number().int().positive().optional().describe("Optional filter by destination"),
  limit: z.number().int().min(1).max(50).default(20).describe("Max number of posts to return"),
});

export const getPostInput = z.object({ id });

export const createDraftInput = z.object({
  destination_id: z.number().int().positive().describe("Destination na paksa ng post"),
  title: z.string().max(150).describe("Post title"),
  content: z.string().max(10000).describe("Post body"),
    plannedDate: z.iso.datetime({ offset: true })
    .optional()
    .describe("Optional planned date/time in ISO 8601 with timezone, e.g. 2026-12-20T09:00:00+08:00 or 2026-12-20T01:00:00Z"),
});

export const updateDraftInput = z.object({
  id: id.describe("ID ng draft post"),
  title: z.string().max(150).optional().describe("New title"),
  content: z.string().max(10000).optional().describe("New content"),
});