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
      labelKey: "ui.system.setupChecklistEnvironment",
      path: paths.environmentsPath,
    },
    flow: {
      actionKey: "ui.system.flowsReview",
      descriptionKey: "ui.system.nextStepFlowDescription",
      labelKey: "ui.system.setupChecklistFlow",
      path: paths.flowsPath,
    },
    report: {
      actionKey: "ui.system.reportsReview",
      descriptionKey: "ui.system.nextStepReportDescription",
      labelKey: "ui.system.setupChecklistReport",
      path: paths.reportsPath,
    },
    run: {
      actionKey: "ui.system.runsReview",
      descriptionKey: "ui.system.nextStepRunDescription",
      labelKey: "ui.system.setupChecklistRun",
      path: paths.runsPath,
    },
    "run-history": {
      actionKey: "ui.system.runHistory",
      descriptionKey: "ui.system.nextStepRunHistoryDescription",
      labelKey: "ui.system.runHistory",
      path: paths.runHistoryPath,
    },
  } as const;

  return detailByStep[nextStep];
}
