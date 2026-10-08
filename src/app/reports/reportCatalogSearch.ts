import { z } from "zod";
import type { SystemReport } from "../../apiTypes";
import { reportBlocksFromTemplate } from "../../components/ReportTemplateEditor/reportTemplateParser";
import { isRecord } from "../../type-guards";

const reportCatalogSearchSchema = z.object({
  query: z.string().max(200).optional(),
  template: z.enum(["configured", "missing"]).optional(),
});

export type WorkspaceReportCatalogFilters = {
  query: string;
  template: "all" | "configured" | "missing";
};

export function reportCatalogSearchFromSearchParameters(
  searchParameters: URLSearchParams,
): WorkspaceReportCatalogFilters {
  const result = reportCatalogSearchSchema.safeParse({
    query: searchParameters.get("query") ?? undefined,
    template: searchParameters.get("template") ?? undefined,
  });

  return result.success
    ? {
        query: result.data.query?.trim() ?? "",
        template: result.data.template ?? "all",
      }
    : { query: "", template: "all" };
}

export function serializeReportCatalogSearch({
  query,
  template,
}: WorkspaceReportCatalogFilters) {
  const searchParameters = new URLSearchParams();
  const normalizedQuery = query.trim();

  if (normalizedQuery) searchParameters.set("query", normalizedQuery);
  if (template !== "all") searchParameters.set("template", template);

  return searchParameters;
}

export function filterWorkspaceReports(
  reports: SystemReport[],
  { query, template }: WorkspaceReportCatalogFilters,
) {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  return reports.filter(
    (report) =>
      (template === "all" ||
        (template === "configured") === hasConfiguredTemplate(report)) &&
      (!normalizedQuery ||
        [report.name, report.description ?? ""].some((value) =>
          value.toLocaleLowerCase().includes(normalizedQuery),
        )),
  );
}

function hasConfiguredTemplate(report: SystemReport) {
  return (
    isRecord(report.template) &&
    reportBlocksFromTemplate(report.template).length > 0
  );
}
