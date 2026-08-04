import type { RunSetupState } from "./runSetup";

export interface SetupReadiness {
  change: boolean;
  environment: boolean;
  mission: boolean;
  report: boolean;
}

export type SetupStepKey = "change" | "environment" | "mission" | "flows" | "report" | "review";

interface SetupStep {
  key: SetupStepKey;
  label: string;
  title: string;
  description: string;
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

export function setupSteps(readiness: SetupReadiness): SetupStep[] {
  return [
    { key: "change", label: "Change", title: "What changed?", description: "Name the validation, PR, branch, release candidate, or manual check this run should evaluate.", ready: readiness.change, required: true },
    { key: "environment", label: "System", title: "Where should it run?", description: "Pick System → Environment. The selected Environment supplies the target URL and context.", ready: readiness.environment, required: true },
    { key: "mission", label: "Mission", title: "What should the agent validate?", description: "Describe the user journey in plain language before choosing optional bundle details.", ready: readiness.mission, required: true },
    { key: "flows", label: "Flows", title: "Add related flows", description: "Optionally run existing Flows against the same selected environment as a bundle.", ready: readiness.environment && readiness.mission, required: false },
    { key: "report", label: "Report", title: "Tune Report questions", description: "Advanced: adjust the questions and evidence the validation owner should review.", ready: readiness.report, required: false },
    { key: "review", label: "Review", title: "Review and start", description: "Confirm the receipt, missing fields, flow count, and evidence expectations before runtime starts.", ready: readiness.environment && readiness.mission, required: true },
  ];
}

export function SetupStepper({ activeStep, onSelect, steps }: { activeStep: number; onSelect: (index: number) => void; steps: SetupStep[] }) {
  return (
    <ol className="setup-stepper" aria-label="Run setup progress">
      {steps.map((step, index) => (
        <li className={stepClass(step, index, activeStep)} key={step.key}>
          <button type="button" onClick={() => onSelect(index)}>
            <span>{step.ready ? "✓" : index + 1}</span>
            <strong>{step.label}</strong>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function WizardControls({ activeStep, canContinue, onStepChange, stepCount }: { activeStep: number; canContinue: boolean; onStepChange: (index: number) => void; stepCount: number }) {
  const isLast = activeStep === stepCount - 1;
  return (
    <div className="wizard-controls">
      <button disabled={activeStep === 0} type="button" onClick={() => onStepChange(activeStep - 1)}>Back</button>
      <button disabled={!canContinue || isLast} type="button" onClick={() => onStepChange(activeStep + 1)}>{isLast ? "Use receipt to start" : "Continue"}</button>
    </div>
  );
}

function stepClass(step: SetupStep, index: number, activeStep: number) {
  if (index === activeStep) return "active";
  return step.ready ? "done" : "pending";
}

export function clampStep(index: number) {
  return Math.min(Math.max(Math.trunc(index), 0), 5);
}
