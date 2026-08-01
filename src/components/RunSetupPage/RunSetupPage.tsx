import { useEffect, useMemo, useState } from "react";
import { api } from "../../api";
import type { Flow, ReleaseCheck, Run } from "../../api";
import { ChangeContextSetup } from "./ChangeContextSetup";
import { FlowGoalSetup } from "./FlowGoalSetup";
import { ReportContractSetup } from "./ReportContractSetup";
import { IntegratedEnvironmentSetup } from "./IntegratedEnvironmentSetup";
import { FlowBundleSetup } from "./FlowBundleSetup";
import { PreRunPreview } from "./PreRunPreview";
import { selectedEnvironmentKey, systemName } from "./runEnvironment";
import { buildRunFlow, createInitialRunSetup, deriveRunPreview, validateRunSetup } from "./runSetup";
import { buildReleaseCheckContext } from "./runSetupReleaseCheck";
import type { RunSetupState } from "./runSetup";
import { loadEnvironmentPrompts } from "./environmentPreferences";
import { SetupStepper, WizardControls, clampStep, setupReadiness, setupSteps } from "./runSetupSteps";
import type { SetupStepKey } from "./runSetupSteps";
import "./run-setup.css";

interface Props {
  activeStepIndex?: number;
  initialState?: RunSetupState;
  existingFlows?: Flow[];
  onStarted: (run: Run, flow: Flow, releaseCheck: ReleaseCheck) => Promise<void> | void;
}

export function RunSetupPage({ activeStepIndex = 0, existingFlows = [], initialState, onStarted }: Props) {
  const [state, setState] = useState<RunSetupState>(() => initialState ?? createInitialRunSetup());
  const [activeStep, setActiveStep] = useState(() => clampStep(activeStepIndex));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => deriveRunPreview(state), [state]);
  const readiness = setupReadiness(state, preview.blocks.length);
  const steps = setupSteps(readiness);
  const step = steps[activeStep];

  useEffect(() => {
    if (initialState) return;
    let active = true;
    loadEnvironmentPrompts().then((environments) => {
      if (active) setState((current) => ({
        ...current,
        selectedSystemName: systemName(environments[0]),
        selectedEnvironment: environments[0]?.id ?? "",
        environments,
      }));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [initialState]);

  const update = (patch: Partial<RunSetupState>) => setState((current) => ({ ...current, ...patch }));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const validation = validateRunSetup(state);
      if (validation) throw new Error(validation);
      const flow = await api.createFlow(buildRunFlow(state));
      const environmentKey = selectedEnvironmentKey(state);
      const flowIds = [flow.id, ...state.selectedExistingFlowIds];
      const runs = [];
      for (const flowId of flowIds) runs.push(await api.startRun(flowId, environmentKey));
      const releaseCheck = await api.createReleaseCheck({
        change_context: buildReleaseCheckContext(state),
        environment_key: environmentKey,
        flow_ids: flowIds,
        run_ids: runs.map((run) => run.id),
      });
      await onStarted(runs[0], flow, releaseCheck);
      setState(createInitialRunSetup());
      setActiveStep(0);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="run-setup redesigned guided">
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
        <PreRunPreview busy={busy} error={error} flowCount={state.selectedExistingFlowIds.length + 1} preview={preview} readiness={readiness} onStart={submit} onJump={setActiveStep} />
      </div>
    </div>
  );
}

function renderStep(key: SetupStepKey, state: RunSetupState, onChange: (patch: Partial<RunSetupState>) => void, flows: Flow[]) {
  switch (key) {
    case "change": return <ChangeContextSetup state={state} onChange={onChange} />;
    case "environment": return <IntegratedEnvironmentSetup state={state} onChange={onChange} />;
    case "mission": return <FlowGoalSetup state={state} onChange={onChange} />;
    case "flows": return <FlowBundleSetup flows={flows} state={state} onChange={onChange} />;
    case "report": return <ReportContractSetup state={state} onChange={onChange} />;
    case "review": return <div className="setup-card review-step"><p className="eyebrow">Review</p><h2>Use the receipt to start the run</h2><p>The right rail is the final receipt. It shows missing fields, selected environment, Flow bundle count, Report questions, and expected evidence before runtime starts.</p></div>;
  }
}
