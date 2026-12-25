// A count that comes from a query. When that query has not loaded, the count is unknown.
export type OverviewCountSource = "environments" | "flows" | "reports" | "runs";

export interface SystemOverviewCard {
  environmentCount: number;
  flowCount: number;
  id: string;
  name: string;
  reportCount: number;
  runCount: number;
}
