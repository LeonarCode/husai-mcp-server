import { z } from "zod";

export const searchPostsInput = z.object({
  keyword: z.string().trim().min(2).max(50).describe("Word to search in post titles and content"),
  limit: z.number().int().min(1).max(20).default(10).describe("Max number of posts to return"),
});