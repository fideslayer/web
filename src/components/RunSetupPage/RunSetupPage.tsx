import { useEffect, useMemo, useState } from "react";
import { runApi } from "../../api-modules/apiRuns";
import type { Flow, SystemReport } from "../../api";
import { PreRunPreview } from "./receipt/PreRunPreview";
import {
  SetupStepper,
  WizardControls,
} from "./wizard-controls/RunSetupControls";
import { RunSetupStep } from "./setup-steps/RunSetupStep";
import { selectedEnvironmentReference } from "./runEnvironment";
import {
  createInitialRunSetup,
  deriveRunPreview,
  validateRunSetup,
} from "./runSetup";
import type { RunSetupState } from "./runSetup";
import {
  useEnvironmentPromptsQuery,
  useSystemsQuery,
} from "../../app/queries/systems";
import {
  clampStep,
  setupReadiness,
  setupSteps,
} from "./setup-steps/runSetupSteps";
import "./styles/run-setup.css";
import { useTranslation } from "../../i18n";
import type { RunSetupPageProps } from "./types/runSetupTypes";

export function RunSetupPage({
  activeStepIndex = 0,
  existingFlows = [],
  existingReports = [],
  initialFlowIds = [],
  initialReportIds = [],
  initialState,
  onStarted,
}: RunSetupPageProps) {
  const { t } = useTranslation();
  // screenshot-policy: nonvisual-query-rewire
  const environmentPromptsQuery = useEnvironmentPromptsQuery();
  const [state, setState] = useState<RunSetupState>(() => ({
    ...(initialState ?? createInitialRunSetup()),
    selectedExistingFlowIds: initialFlowIds,
    selectedReportIds: initialReportIds,
  }));
  const systems = useSystemsQuery().systems;
  const includeSystemStep = systems.length > 1;
  const [activeStep, setActiveStep] = useState(() =>
    clampStep(activeStepIndex, includeSystemStep ? 5 : 4),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => deriveRunPreview(state), [state]);
  const readiness = setupReadiness(state);
  const steps = setupSteps(readiness, includeSystemStep);
  const step = steps[activeStep];

  useEffect(() => {
    setActiveStep((current) => clampStep(current, steps.length - 1));
  }, [steps.length]);

  useEffect(() => {
    if (initialState || !environmentPromptsQuery.data) return;
    const environments = environmentPromptsQuery.data;
    setState((current) => ({
      ...current,
      selectedSystemId: current.selectedSystemId || systems[0]?.id || "",
      selectedEnvironment: environments[0]?.id ?? "",
      environments,
    }));
  }, [environmentPromptsQuery.data, initialState, systems]);

  const update = (patch: Partial<RunSetupState>) =>
    setState((current) => ({ ...current, ...patch }));
  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const validation = validateRunSetup(state);
      if (validation) throw new Error(validation);
      // screenshot-policy: nonvisual-navigation-rewire (Registry contract only)
      const runs = await Promise.all(
        state.selectedExistingFlowIds.map((flowId) => {
          const flow = existingFlows.find(({ id }) => id === flowId);
          return runApi.createRun(
            flowId,
            selectedEnvironmentReference(
              state,
              flow?.system_id || state.selectedSystemId,
            ),
          );
        }),
      );
      await onStarted(runs);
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
      <SetupStepper
        activeStep={activeStep}
        onSelect={setActiveStep}
        steps={steps}
      />
      <section
        className="setup-wizard-panel"
        aria-labelledby="setup-step-title"
      >
        <div className="wizard-header">
          <p className="eyebrow">
            {t("wf.setup.summary")} {activeStep + 1} / {steps.length}
          </p>
          <h2 id="setup-step-title">{t(step.title)}</h2>
          <p>{t(step.description)}</p>
        </div>
        <div className="setup-fields setup-flow">
          <RunSetupStep
            flows={existingFlows}
            reports={existingReports}
            state={state}
            step={step.key}
            systems={systems}
            onChange={update}
          />
        </div>
        <WizardControls
          activeStep={activeStep}
          canContinue={step.ready || !step.required}
          onStepChange={setActiveStep}
          stepCount={steps.length}
        />
      </section>
      <div className="setup-summary receipt-rail">
        <PreRunPreview
          busy={busy}
          error={error}
          flowCount={state.selectedExistingFlowIds.length}
          reportCount={state.selectedReportIds.length}
          preview={preview}
          readiness={readiness}
          onStart={submit}
          onJump={setActiveStep}
        />
      </div>
    </div>
  );
}
