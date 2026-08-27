import type { SystemOverviewCard } from "./systemOverviewTypes";

export type SystemSetupAction = "environment" | "flow" | "run" | null;

export function systemSetupAction({
  environmentCount,
  flowCount,
  runCount,
}: SystemOverviewCard): SystemSetupAction {
  if (environmentCount === 0) return "environment";
  if (flowCount === 0) return "flow";
  if (runCount === 0) return "run";
  return null;
}
