import type { VerdictCounts, VerdictItem } from "./verdict-counts";

const FLOW_IDS = ["a", "b", "c", "d", "e"];
const STEPS_PER_FLOW = [9, 9, 3, 3, 3];

/** Flows a, b and c failed. */
export const FAILED_FLOWS = new Set(["a", "b", "c"]);
/** 27 steps over five flows. Steps 1, 3, 7 and 14 failed. */
export const FAILED_STEPS = new Set([1, 3, 7, 14]);

export function makeCounts(
  failedFlows: Set<string>,
  failedSteps: Set<number>,
): VerdictCounts {
  const flows = FLOW_IDS.map((id, index): VerdictItem => ({
    result: failedFlows.has(id) ? "fail" : "pass",
    id: `flow:${id}`,
    group: id,
    kind: "flow",
    flowName: `flow-${id}`,
    flowNumber: index + 1,
  }));
  let position = 0;
  const steps = FLOW_IDS.flatMap((id, flowIndex) =>
    Array.from({ length: STEPS_PER_FLOW[flowIndex] }, (_, stepIndex) => {
      const item: VerdictItem = {
        result: failedSteps.has(position) ? "fail" : "pass",
        id: `step:${id}:${stepIndex + 1}`,
        group: id,
        kind: "step",
        flowName: `flow-${id}`,
        flowNumber: flowIndex + 1,
        stepKey: `step-${position}`,
        stepNumber: stepIndex + 1,
      };
      position += 1;
      return item;
    }),
  );
  return { flows, steps };
}
