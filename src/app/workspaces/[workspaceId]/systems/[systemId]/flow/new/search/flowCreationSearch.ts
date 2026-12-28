import { z } from "zod";

const flowCreationSearchSchema = z.object({
  report: z.string().trim().min(1).max(128).optional(),
});

export function selectedReportIdFromSearch(searchParameters: URLSearchParams) {
  const result = flowCreationSearchSchema.safeParse({
    report: searchParameters.get("report") ?? undefined,
  });

  return result.success ? result.data.report : undefined;
}
