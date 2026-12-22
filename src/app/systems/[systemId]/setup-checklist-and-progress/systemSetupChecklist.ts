import type { SystemNextStep } from "../next-step/systemNextStep";

const SETUP_STEPS: readonly SystemNextStep[] = [
  "environment",
  "flow",
  "report",
  "run",
];

export type SystemSetupChecklistItem = {
  isComplete: boolean;
  isCurrent: boolean;
  step: SystemNextStep;
};

export function systemSetupChecklist(
  nextStep: SystemNextStep,
): readonly SystemSetupChecklistItem[] {
  const currentIndex = SETUP_STEPS.indexOf(nextStep);

  return SETUP_STEPS.map((step, index) => ({
    isComplete: currentIndex === -1 || index < currentIndex,
    isCurrent: index === currentIndex,
    step,
  }));
}
