import type { SystemNextStep } from "./systemNextStep";

type SystemNextStepPaths = {
  environmentsPath: string;
  flowsPath: string;
  reportsPath: string;
  runHistoryPath: string;
  runSetupPath: string;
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
      actionKey: "ui.system.runHistoryStartRun",
      descriptionKey: "ui.system.nextStepRunDescription",
      labelKey: "ui.system.setupChecklistRun",
      path: paths.runSetupPath,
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
