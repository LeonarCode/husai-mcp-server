import { z } from "zod";
export const listVisualBriefsInput = z.object({
    keyword: z.string().trim().max(50).default("").describe("Optional filter, e.g. 'beach', 'cave', 'festival'"),
});
export const getVisualBriefInput = z.object({
    id: z.string().trim().regex(/^VB\d{2,3}$/i, "Use a brief id like VB01").describe("Visual Brief id, e.g. VB01"),
});
