export type SystemNextStep =
  | "environment"
  | "flow"
  | "report"
  | "run"
  | "run-history";

type SystemNextStepInput = {
  environmentCount: number;
  flowCount: number;
  reportCount: number;
  runCount: number;
};

export function systemNextStep({
  environmentCount,
  flowCount,
  reportCount,
  runCount,
}: SystemNextStepInput): SystemNextStep {
  if (environmentCount === 0) return "environment";
  if (flowCount === 0) return "flow";
  if (reportCount === 0) return "report";
  if (runCount === 0) return "run";
  return "run-history";
}
