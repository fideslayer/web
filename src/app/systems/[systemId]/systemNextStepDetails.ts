import type { SystemNextStep } from "./systemNextStep";

type SystemNextStepPaths = {
  environmentsPath: string;
  flowsPath: string;
  reportsPath: string;
  runHistoryPath: string;
  runsPath: string;
};

export function systemNextStepDetails(
  nextStep: SystemNextStep,
  paths: SystemNextStepPaths,
) {
  const detailByStep = {
    environment: {
      actionKey: "ui.system.environmentsReview",
      descriptionKey: "ui.system.nextStepEnvironmentDescription",
      path: paths.environmentsPath,
    },
    flow: {
      actionKey: "ui.system.flowsReview",
      descriptionKey: "ui.system.nextStepFlowDescription",
      path: paths.flowsPath,
    },
    report: {
      actionKey: "ui.system.reportsReview",
      descriptionKey: "ui.system.nextStepReportDescription",
      path: paths.reportsPath,
    },
    run: {
      actionKey: "ui.system.runsReview",
      descriptionKey: "ui.system.nextStepRunDescription",
      path: paths.runsPath,
    },
    "run-history": {
      actionKey: "ui.system.runHistory",
      descriptionKey: "ui.system.nextStepRunHistoryDescription",
      path: paths.runHistoryPath,
    },
  } as const;

  return detailByStep[nextStep];
}
