import type { SystemNextStep } from "../next-step/systemNextStep";

const TOTAL_SYSTEM_SETUP_STEPS = 4;

export type SystemSetupProgress = {
  completedSteps: number;
  totalSteps: number;
};

export function systemSetupProgress(
  nextStep: SystemNextStep,
): SystemSetupProgress {
  const completedStepsByNextStep: Record<SystemNextStep, number> = {
    environment: 0,
    flow: 1,
    report: 2,
    run: 3,
    "run-history": TOTAL_SYSTEM_SETUP_STEPS,
  };

  return {
    completedSteps: completedStepsByNextStep[nextStep],
    totalSteps: TOTAL_SYSTEM_SETUP_STEPS,
  };
}
