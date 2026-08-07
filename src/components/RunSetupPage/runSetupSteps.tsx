import type { RunSetupState } from "./runSetup";
import { useTranslation } from "../../i18n";
import type { TranslationKey } from "../../i18nTranslations";

export interface SetupReadiness {
  change: boolean;
  environment: boolean;
  mission: boolean;
  report: boolean;
}

export type SetupStepKey = "change" | "environment" | "mission" | "flows" | "report" | "review";

interface SetupStep {
  key: SetupStepKey;
  label: TranslationKey;
  title: TranslationKey;
  description: TranslationKey;
  ready: boolean;
  required: boolean;
}

export function setupReadiness(state: RunSetupState, reportBlocks: number): SetupReadiness {
  return {
    change: Boolean(state.changeRef.trim() || state.changeSummary.trim() || state.changeKind === "manual_check"),
    environment: state.environments.some((environment) => environment.id === state.selectedEnvironment && environment.name.trim() && environment.initialPrompt.trim()),
    mission: Boolean(state.goal.trim()),
    report: reportBlocks > 0,
  };
}

export function setupSteps(readiness: SetupReadiness, includeSystemStep = true): SetupStep[] {
  return [
    { key: "change", label: "wf.setup.change", title: "wf.setup.whatChanged", description: "wf.setup.changeDescription", ready: readiness.change, required: true },
    ...(includeSystemStep ? [{ key: "environment" as const, label: "wf.setup.system" as const, title: "wf.setup.selectExecution" as const, description: "wf.setup.environmentDescription" as const, ready: readiness.environment, required: true }] : []),
    { key: "mission", label: "wf.setup.mission", title: "wf.setup.agentMission", description: "wf.setup.missionDescription", ready: readiness.mission, required: true },
    { key: "flows", label: "wf.setup.flows", title: "wf.setup.connectFlows", description: "wf.setup.flowsDescription", ready: readiness.environment && readiness.mission, required: false },
    { key: "report", label: "wf.setup.report", title: "wf.setup.reportContract", description: "wf.setup.reportDescription", ready: readiness.report, required: false },
    { key: "review", label: "wf.setup.review", title: "wf.setup.reviewStart", description: "wf.setup.reviewDescription", ready: readiness.environment && readiness.mission, required: true },
  ];
}

export function SetupStepper({ activeStep, onSelect, steps }: { activeStep: number; onSelect: (index: number) => void; steps: SetupStep[] }) {
  const { t } = useTranslation();
  return (
    <ol className="setup-stepper" aria-label={t("wf.setup.runSetup")}>
      {steps.map((step, index) => (
        <li className={stepClass(step, index, activeStep)} key={step.key}>
          <button type="button" onClick={() => onSelect(index)}>
            <span>{step.ready ? String.fromCharCode(0x2713) : index + 1}</span>
            <strong>{t(step.label)}</strong>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function WizardControls({ activeStep, canContinue, onStepChange, stepCount }: { activeStep: number; canContinue: boolean; onStepChange: (index: number) => void; stepCount: number }) {
  const { t } = useTranslation();
  const isLast = activeStep === stepCount - 1;
  return (
    <div className="wizard-controls">
      <button disabled={activeStep === 0} type="button" onClick={() => onStepChange(activeStep - 1)}>{t("wf.setup.back")}</button>
      <button disabled={!canContinue || isLast} type="button" onClick={() => onStepChange(activeStep + 1)}>{isLast ? t("wf.setup.reviewStart") : t("wf.setup.continue")}</button>
    </div>
  );
}

function stepClass(step: SetupStep, index: number, activeStep: number) {
  if (index === activeStep) return "active";
  return step.ready ? "done" : "pending";
}

export function clampStep(index: number, maxStep = 5) {
  return Math.min(Math.max(Math.trunc(index), 0), maxStep);
}
