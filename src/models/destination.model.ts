import { z } from "zod";

export const getDestinationInput = z.object({
  id: z.number().int().positive().describe("ID ng destination"),
});