import { z } from "zod";
export const listDestinationsInput = z.object({
    keyword: z.string().max(50).default("").describe("Optional filter by name or location"),
});
export const getDestinationInput = z.object({
    id: z.number().int().positive().describe("ID ng destination"),
});
