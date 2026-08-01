import { useEffect, useMemo, useState } from "react";
import { api } from "../../api";
import type { Flow, Run } from "../../api";
import { ChangeContextSetup } from "./ChangeContextSetup";
import { DogfoodFlowGoalSetup } from "./DogfoodFlowGoalSetup";
import { DogfoodReportContractSetup } from "./DogfoodReportContractSetup";
import { IntegratedEnvironmentSetup } from "./IntegratedEnvironmentSetup";
import { FlowBundleSetup } from "./FlowBundleSetup";
import { PreRunDogfoodPreview } from "./PreRunDogfoodPreview";
import { selectedEnvironmentKey } from "./dogfoodEnvironment";
import { buildDogfoodFlow, createInitialDogfoodSetup, deriveDogfoodPreview, validateDogfoodSetup } from "./dogfoodSetup";
import type { DogfoodSetupState } from "./dogfoodSetup";
import { loadEnvironmentPrompts } from "./environmentPreferences";
import { SetupStepper, WizardControls, clampStep, setupReadiness, setupSteps } from "./dogfoodRunSetupSteps";
import type { SetupStepKey } from "./dogfoodRunSetupSteps";
import "./dogfood-run-setup.css";

interface Props {
  activeStepIndex?: number;
  initialState?: DogfoodSetupState;
  existingFlows?: Flow[];
  onStarted: (run: Run, flow: Flow) => Promise<void> | void;
}

export function DogfoodRunSetupPage({ activeStepIndex = 0, existingFlows = [], initialState, onStarted }: Props) {
  const [state, setState] = useState<DogfoodSetupState>(() => initialState ?? createInitialDogfoodSetup());
  const [activeStep, setActiveStep] = useState(() => clampStep(activeStepIndex));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => deriveDogfoodPreview(state), [state]);
  const readiness = setupReadiness(state, preview.blocks.length);
  const steps = setupSteps(readiness);
  const step = steps[activeStep];

  useEffect(() => {
    if (initialState) return;
    let active = true;
    loadEnvironmentPrompts().then((environments) => {
      if (active) setState((current) => ({
        ...current,
        selectedEnvironment: environments[0]?.id ?? "",
        environments,
      }));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [initialState]);

  const update = (patch: Partial<DogfoodSetupState>) => setState((current) => ({ ...current, ...patch }));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const validation = validateDogfoodSetup(state);
      if (validation) throw new Error(validation);
      const flow = await api.createFlow(buildDogfoodFlow(state));
      const environmentKey = selectedEnvironmentKey(state);
      const flowIds = [flow.id, ...state.selectedExistingFlowIds];
      const runs = [];
      for (const flowId of flowIds) runs.push(await api.startRun(flowId, environmentKey));
      await onStarted(runs[0], flow);
      setState(createInitialDogfoodSetup());
      setActiveStep(0);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dogfood-setup redesigned guided">
      <SetupStepper activeStep={activeStep} onSelect={setActiveStep} steps={steps} />
      <section className="setup-wizard-panel" aria-labelledby="setup-step-title">
        <div className="wizard-header">
          <p className="eyebrow">Step {activeStep + 1} of {steps.length}</p>
          <h2 id="setup-step-title">{step.title}</h2>
          <p>{step.description}</p>
        </div>
        <div className="setup-fields setup-flow">{renderStep(step.key, state, update, existingFlows)}</div>
        <WizardControls activeStep={activeStep} canContinue={step.ready || !step.required} onStepChange={setActiveStep} stepCount={steps.length} />
      </section>
      <div className="setup-summary receipt-rail">
        <PreRunDogfoodPreview busy={busy} error={error} flowCount={state.selectedExistingFlowIds.length + 1} preview={preview} readiness={readiness} onStart={submit} onJump={setActiveStep} />
      </div>
    </div>
  );
}

function renderStep(key: SetupStepKey, state: DogfoodSetupState, onChange: (patch: Partial<DogfoodSetupState>) => void, flows: Flow[]) {
  switch (key) {
    case "change": return <ChangeContextSetup state={state} onChange={onChange} />;
    case "environment": return <IntegratedEnvironmentSetup state={state} onChange={onChange} />;
    case "mission": return <DogfoodFlowGoalSetup state={state} onChange={onChange} />;
    case "flows": return <FlowBundleSetup flows={flows} state={state} onChange={onChange} />;
    case "report": return <DogfoodReportContractSetup state={state} onChange={onChange} />;
    case "review": return <div className="setup-card review-step"><p className="eyebrow">Review</p><h2>Use the receipt to start the run</h2><p>The right rail is the final receipt. It shows missing fields, selected environment, Flow bundle count, Report questions, and expected evidence before runtime starts.</p></div>;
  }
}
