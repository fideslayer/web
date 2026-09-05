import { z } from "zod";
import type { Flow } from "../../../../apiTypes";

const flowCatalogSearchSchema = z.object({
  query: z.string().max(200).optional(),
});

export function flowCatalogSearchFromSearchParameters(
  searchParameters: URLSearchParams,
) {
  const result = flowCatalogSearchSchema.safeParse({
    query: searchParameters.get("query") ?? undefined,
  });

  return result.success ? (result.data.query?.trim() ?? "") : "";
}

export function serializeFlowCatalogSearch(query: string) {
  const searchParameters = new URLSearchParams();
  const normalizedQuery = query.trim();

  if (normalizedQuery) searchParameters.set("query", normalizedQuery);

  return searchParameters;
}

export function filterSystemFlows(flows: Flow[], query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  if (!normalizedQuery) return flows;

  return flows.filter((flow) =>
    [flow.name, flow.instructions].some((value) =>
      value.toLocaleLowerCase().includes(normalizedQuery),
    ),
  );
}
