import type { SystemOverviewCard } from "./systemOverviewTypes";

export type SystemSetupAction = "environment" | "flow" | null;

export function systemSetupAction({
  environmentCount,
  flowCount,
}: SystemOverviewCard): SystemSetupAction {
  if (environmentCount === 0) return "environment";
  if (flowCount === 0) return "flow";
  return null;
}
