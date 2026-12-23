import type { SystemOverviewCard } from "../systemOverviewTypes";

export type SystemSetupAction =
  "environment" | "flow" | "report" | "run" | null;

export function systemSetupAction({
  environmentCount,
  flowCount,
  reportCount,
  runCount,
}: SystemOverviewCard): SystemSetupAction {
  if (environmentCount === 0) return "environment";
  if (flowCount === 0) return "flow";
  if (reportCount === 0) return "report";
  if (runCount === 0) return "run";
  return null;
}
