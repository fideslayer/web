import { z } from "zod";
import type { Flow, SystemReport } from "../../../../../apiTypes";
import { flowsUsingReport } from "../flow-usage/reportFlowUsage";

const reportCatalogSearchSchema = z.object({
  query: z.string().max(200).optional(),
  usage: z.enum(["unused"]).optional(),
});

export function reportCatalogSearchFromSearchParameters(
  searchParameters: URLSearchParams,
) {
  const result = reportCatalogSearchSchema.safeParse({
    query: searchParameters.get("query") ?? undefined,
  });

  return result.success ? (result.data.query?.trim() ?? "") : "";
}

export function unusedReportsFilterFromSearchParameters(
  searchParameters: URLSearchParams,
) {
  const result = reportCatalogSearchSchema.safeParse({
    usage: searchParameters.get("usage") ?? undefined,
  });

  return result.success && result.data.usage === "unused";
}

export function activeUnusedReportsFilterFromSearchParameters(
  searchParameters: URLSearchParams,
  usageFilterAvailable: boolean,
) {
  return (
    usageFilterAvailable &&
    unusedReportsFilterFromSearchParameters(searchParameters)
  );
}

export function serializeReportCatalogSearch(
  query: string,
  unusedOnly = false,
) {
  const searchParameters = new URLSearchParams();
  const normalizedQuery = query.trim();

  if (normalizedQuery) searchParameters.set("query", normalizedQuery);
  if (unusedOnly) searchParameters.set("usage", "unused");

  return searchParameters;
}

export function filterSystemReports(reports: SystemReport[], query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  if (!normalizedQuery) return reports;

  return reports.filter((report) =>
    [report.name, report.description ?? ""].some((value) =>
      value.toLocaleLowerCase().includes(normalizedQuery),
    ),
  );
}

export function filterUnusedSystemReports(
  reports: SystemReport[],
  flows: Flow[],
) {
  return reports.filter(
    (report) => flowsUsingReport(flows, report.id).length === 0,
  );
}
