import { useEffect, useMemo, useState } from "react";
import { api } from "../../api";
import type { Flow } from "../../api";
import { useTranslation } from "../../i18n";
import { FlowGoalSetup } from "./FlowGoalSetup";
import { ReportContractSetup } from "./ReportContractSetup";
import { IntegratedEnvironmentSetup } from "./IntegratedEnvironmentSetup";
import { PreRunPreview } from "./PreRunPreview";
import { systemName, systemNames } from "./runEnvironment";
import { buildRunFlow, createInitialRunSetup, deriveRunPreview, validateRunSetup } from "./runSetup";
import type { RunSetupState } from "./runSetup";
import { loadEnvironmentPrompts } from "./environmentPreferences";
import { SetupStepper, WizardControls, clampStep, setupReadiness, setupSteps } from "./runSetupSteps";
import type { SetupStepKey } from "./runSetupSteps";
import "./run-setup.css";

interface Properties {
  activeStepIndex?: number;
  initialState?: RunSetupState;
  onCreated: (flow: Flow) => Promise<void> | void;
}

export function RunSetupPage({ activeStepIndex = 0, initialState, onCreated }: Properties) {
  const { t } = useTranslation();
  const [state, setState] = useState<RunSetupState>(() => initialState ?? createInitialRunSetup());
  const includeSystemStep = systemNames(state).length > 1;
  const steps = setupSteps(setupReadiness(state, deriveRunPreview(state).blocks.length), includeSystemStep);
  const [activeStep, setActiveStep] = useState(() => clampStep(activeStepIndex, steps.length - 1));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => deriveRunPreview(state), [state]);
  const readiness = setupReadiness(state, preview.blocks.length);
  const step = steps[activeStep];

  useEffect(() => { setActiveStep((current) => clampStep(current, steps.length - 1)); }, [steps.length]);
  useEffect(() => {
    if (initialState) return;
    let active = true;
    loadEnvironmentPrompts().then((environments) => {
      if (active) setState((current) => ({ ...current, selectedSystemName: systemName(environments[0]), selectedEnvironment: environments[0]?.id ?? "", environments }));
    }).catch(() => {});
    return () => { active = false; };
  }, [initialState]);

  const update = (patch: Partial<RunSetupState>) => { setState((current) => ({ ...current, ...patch })); };
  const submit = async () => {
    setBusy(true); setError(null);
    try {
      const validation = validateRunSetup(state);
      if (validation) throw new Error(validation);
      const flow = await api.createFlow(buildRunFlow(state));
      await onCreated(flow);
      setState(createInitialRunSetup()); setActiveStep(0);
    } catch (error_) { setError(error_ instanceof Error ? error_.message : String(error_)); }
    finally { setBusy(false); }
  };

  return <div className="run-setup redesigned guided">
    <SetupStepper activeStep={activeStep} onSelect={setActiveStep} steps={steps} />
    <section className="setup-wizard-panel" aria-labelledby="setup-step-title">
      <div className="wizard-header"><p className="eyebrow">Flow setup · {activeStep + 1} / {steps.length}</p><h2 id="setup-step-title">{t(step.title)}</h2><p>{t(step.description)}</p></div>
      <div className="setup-fields setup-flow">{renderStep(step.key, state, update)}</div>
      <WizardControls activeStep={activeStep} canContinue={step.ready || !step.required} onStepChange={setActiveStep} stepCount={steps.length} />
    </section>
    <div className="setup-summary receipt-rail"><PreRunPreview busy={busy} error={error} preview={preview} readiness={readiness} onStart={submit} onJump={setActiveStep} /></div>
  </div>;
}
function renderStep(key: SetupStepKey, state: RunSetupState, onChange: (patch: Partial<RunSetupState>) => void) {
  switch (key) {
    case "environment": { return <IntegratedEnvironmentSetup state={state} onChange={onChange} />;
    }

    case "mission": { return <FlowGoalSetup state={state} onChange={onChange} />;
    }

    case "report": { return <ReportContractSetup state={state} onChange={onChange} />;
    }

    case "review": { return <ReviewStep />;
    }
  }
}
function ReviewStep() { const { t } = useTranslation(); return <div className="setup-card review-step"><p className="eyebrow">Review</p><h2>{t("wf.setup.reviewStart")}</h2><p>Save this Flow. Run it later from a Validation.</p></div>; }
