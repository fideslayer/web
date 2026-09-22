import { z } from "zod";

const importResultSchema = z.object({
  status: z.literal("applied"),
  result: z.object({
    workspace_id: z.string(),
    systems: z.array(z.object({ id: z.string(), name: z.string() })),
  }),
});

export function importedSystems(value: unknown) {
  const parsed = importResultSchema.safeParse(value);
  return parsed.success ? parsed.data.result.systems : null;
}
