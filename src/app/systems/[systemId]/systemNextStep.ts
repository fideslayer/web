export type SystemNextStep = "environment" | "flow" | "run" | "run-history";

type SystemNextStepInput = {
  environmentCount: number;
  flowCount: number;
  runCount: number;
};

export function systemNextStep({
  environmentCount,
  flowCount,
  runCount,
}: SystemNextStepInput): SystemNextStep {
  if (environmentCount === 0) return "environment";
  if (flowCount === 0) return "flow";
  if (runCount === 0) return "run";
  return "run-history";
}
