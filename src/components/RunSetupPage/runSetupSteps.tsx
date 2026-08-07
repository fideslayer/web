import type { RunSetupState } from "./runSetup";
import { useTranslation } from "../../i18n";
import type { TranslationKey } from "../../i18nTranslations";

export interface SetupReadiness { change: boolean; environment: boolean; flows: boolean; report: boolean; }
export type SetupStepKey = "change" | "environment" | "flows" | "report" | "review";

interface SetupStep { key: SetupStepKey; label: TranslationKey; title: TranslationKey; description: TranslationKey; ready: boolean; required: boolean; }

export function setupReadiness(state: RunSetupState): SetupReadiness {
  return {
    change: Boolean(state.changeRef.trim() || state.changeSummary.trim() || state.changeKind === "manual_check"),
    environment: state.environments.some((environment) => environment.id === state.selectedEnvironment && environment.name.trim() && environment.initialPrompt.trim()),
    flows: state.selectedExistingFlowIds.length > 0,
    report: state.selectedReportIds.length > 0,
  };
}

export function setupSteps(readiness: SetupReadiness): SetupStep[] {
  return [
    { key: "change", label: "wf.setup.change", title: "wf.setup.whatChanged", description: "wf.setup.changeDescription", ready: readiness.change, required: true },
    { key: "environment", label: "wf.setup.system", title: "wf.setup.selectExecution", description: "wf.setup.environmentDescription", ready: readiness.environment, required: true },
    { key: "flows", label: "wf.setup.flows", title: "wf.setup.connectFlows", description: "wf.setup.flowsDescription", ready: readiness.flows, required: true },
    { key: "report", label: "wf.setup.report", title: "Select reports", description: "Choose the reusable workspace Reports this Validation must fill.", ready: readiness.report, required: true },
    { key: "review", label: "wf.setup.review", title: "wf.setup.reviewStart", description: "wf.setup.reviewDescription", ready: readiness.environment && readiness.flows && readiness.report, required: true },
  ];
}

export function SetupStepper({ activeStep, onSelect, steps }: { activeStep: number; onSelect: (index: number) => void; steps: SetupStep[] }) {
  const { t } = useTranslation();
  return <ol className="setup-stepper" aria-label={t("wf.setup.runSetup")}>{steps.map((step, index) => <li className={stepClass(step, index, activeStep)} key={step.key}><button type="button" onClick={() => onSelect(index)}><span>{step.ready ? String.fromCharCode(0x2713) : index + 1}</span><strong>{t(step.label)}</strong></button></li>)}</ol>;
}

export function WizardControls({ activeStep, canContinue, onStepChange, stepCount }: { activeStep: number; canContinue: boolean; onStepChange: (index: number) => void; stepCount: number }) {
  const { t } = useTranslation();
  const isLast = activeStep === stepCount - 1;
  return <div className="wizard-controls"><button disabled={activeStep === 0} type="button" onClick={() => onStepChange(activeStep - 1)}>{t("wf.setup.back")}</button><button disabled={!canContinue || isLast} type="button" onClick={() => onStepChange(activeStep + 1)}>{isLast ? t("wf.setup.reviewStart") : t("wf.setup.continue")}</button></div>;
}

function stepClass(step: SetupStep, index: number, activeStep: number) { if (index === activeStep) return "active"; return step.ready ? "done" : "pending"; }
export function clampStep(index: number) { return Math.min(Math.max(Math.trunc(index), 0), 4); }
