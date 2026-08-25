import { z } from "zod";
import type { WorkspaceReport } from "../../apiTypes";

const reportCatalogSearchSchema = z.object({
  query: z.string().max(200).optional(),
});

export function reportCatalogSearchFromSearchParameters(
  searchParameters: URLSearchParams,
) {
  const result = reportCatalogSearchSchema.safeParse({
    query: searchParameters.get("query") ?? undefined,
  });

  return result.success ? (result.data.query?.trim() ?? "") : "";
}

export function serializeReportCatalogSearch(query: string) {
  const searchParameters = new URLSearchParams();
  const normalizedQuery = query.trim();

  if (normalizedQuery) searchParameters.set("query", normalizedQuery);

  return searchParameters;
}

export function filterWorkspaceReports(
  reports: WorkspaceReport[],
  query: string,
) {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  if (!normalizedQuery) return reports;

  return reports.filter((report) =>
    [report.name, report.description ?? ""].some((value) =>
      value.toLocaleLowerCase().includes(normalizedQuery),
    ),
  );
}
