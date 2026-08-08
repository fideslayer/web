import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { TranslationKey } from "../../i18nTranslations";
import type { RunSetupState } from "./runSetup";
export interface SetupReadiness { environment: boolean; mission: boolean; report: boolean; }
export type SetupStepKey = "environment" | "mission" | "report" | "review";
interface SetupStep { key: SetupStepKey; label: TranslationKey; title: TranslationKey; description: TranslationKey; ready: boolean; required: boolean; }
export function setupReadiness(state: RunSetupState, reportBlocks: number): SetupReadiness {
  return { environment: state.environments.some((environment) => environment.id === state.selectedEnvironment && environment.name.trim() && environment.initialPrompt.trim()), mission: Boolean(state.goal.trim()), report: reportBlocks > 0 };
}
export function setupSteps(readiness: SetupReadiness, includeSystemStep = true): SetupStep[] {
  return [
    ...(includeSystemStep ? [{ key: "environment" as const, label: "wf.setup.system" as const, title: "wf.setup.selectExecution" as const, description: "wf.setup.environmentDescription" as const, ready: readiness.environment, required: true }] : []),
    { key: "mission", label: "wf.setup.mission", title: "wf.setup.agentMission", description: "wf.setup.missionDescription", ready: readiness.mission, required: true },
    { key: "report", label: "wf.setup.report", title: "wf.setup.reportContract", description: "wf.setup.reportDescription", ready: readiness.report, required: false },
    { key: "review", label: "wf.setup.review", title: "wf.setup.reviewStart", description: "wf.setup.reviewDescription", ready: readiness.environment && readiness.mission, required: true },
  ];
}
export function SetupStepper({ activeStep, onSelect, steps }: { activeStep: number; onSelect: (index: number) => void; steps: SetupStep[] }) { const { t } = useTranslation(); return <ol className="setup-stepper" aria-label="Flow setup">{steps.map((step, index) => <li className={stepClass(step, index, activeStep)} key={step.key}><button type="button" onClick={() => { onSelect(index); }}><span>{step.ready ? "✓" : index + 1}</span><strong>{t(step.label)}</strong></button></li>)}</ol>; }
export function WizardControls({ activeStep, canContinue, onStepChange, stepCount }: { activeStep: number; canContinue: boolean; onStepChange: (index: number) => void; stepCount: number }) { const { t } = useTranslation(); const isLast = activeStep === stepCount - 1; return <div className="wizard-controls"><Button disabled={activeStep === 0} onClick={() => { onStepChange(activeStep - 1); }} type="button" variant="subtle">{t("wf.setup.back")}</Button><Button disabled={!canContinue || isLast} onClick={() => { onStepChange(activeStep + 1); }} type="button">{t("wf.setup.continue")}</Button></div>; }
function stepClass(step: SetupStep, index: number, activeStep: number) { return index === activeStep ? "active" : (step.ready ? "done" : "pending"); }
export function clampStep(index: number, maxStep = 3) { return Math.min(Math.max(Math.trunc(index), 0), maxStep); }
