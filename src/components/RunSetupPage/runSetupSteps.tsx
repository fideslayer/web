// screenshot-policy: nonvisual-query-rewire — EnvironmentRef preserves the existing selection UI.
import type { TranslationKey } from "../../i18n";
import { sameEnvironmentRef, environmentKey } from "../../environmentRef";
import type { RunSetupState } from "./runSetup";

export interface SetupReadiness {
  change: boolean;
  environment: boolean;
  flows: boolean;
  report: boolean;
}
export type SetupStepKey =
  "change" | "environment" | "flows" | "report" | "review";

export interface SetupStep {
  key: SetupStepKey;
  label: TranslationKey;
  title: TranslationKey;
  description: TranslationKey;
  ready: boolean;
  required: boolean;
}

export function setupReadiness(state: RunSetupState): SetupReadiness {
  return {
    change: Boolean(
      state.changeRef.trim() ||
      state.changeSummary.trim() ||
      state.changeKind === "manual_check",
    ),
    environment: state.environments.some(
      (environment) =>
        sameEnvironmentRef(environment.reference, state.selectedEnvironment) &&
        environmentKey(environment.reference) &&
        environment.prompt.trim(),
    ),
    flows: state.selectedExistingFlowIds.length > 0,
    report: state.selectedReportIds.length > 0,
  };
}

export function setupSteps(
  readiness: SetupReadiness,
  includeSystemStep = true,
): SetupStep[] {
  return [
    {
      key: "change",
      label: "wf.setup.change",
      title: "wf.setup.whatChanged",
      description: "wf.setup.changeDescription",
      ready: readiness.change,
      required: true,
    },
    ...(includeSystemStep
      ? [
          {
            key: "environment" as const,
            label: "wf.setup.system" as const,
            title: "wf.setup.selectExecution" as const,
            description: "wf.setup.environmentDescription" as const,
            ready: readiness.environment,
            required: true,
          },
        ]
      : []),
    {
      key: "flows",
      label: "wf.setup.flows",
      title: "wf.setup.connectFlows",
      description: "wf.setup.flowsDescription",
      ready: readiness.flows,
      required: true,
    },
    {
      key: "report",
      label: "wf.setup.report",
      title: "ui.workspaceReports.setup.title",
      description: "ui.workspaceReports.setup.description",
      ready: readiness.report,
      required: true,
    },
    {
      key: "review",
      label: "wf.setup.review",
      title: "wf.setup.reviewStart",
      description: "wf.setup.reviewDescription",
      ready: readiness.environment && readiness.flows && readiness.report,
      required: true,
    },
  ];
}

export function clampStep(index: number, maxStep = 4) {
  return Math.min(Math.max(Math.trunc(index), 0), maxStep);
}
