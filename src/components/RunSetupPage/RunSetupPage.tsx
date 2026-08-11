import { useEffect, useMemo, useState } from "react";
import { useStartValidationRunsMutation } from "../../app/queries/schedulesAndValidations";
import type { Flow, WorkspaceReport } from "../../api";
import { PreRunPreview } from "./PreRunPreview";
import { SetupStepper, WizardControls } from "./RunSetupControls";
import { RunSetupStep } from "./RunSetupStep";
import {
  selectedEnvironmentKey,
  systemName,
  systemNames,
} from "./runEnvironment";
import {
  createInitialRunSetup,
  deriveRunPreview,
  validateRunSetup,
} from "./runSetup";
import { buildValidationContext } from "./runSetupValidation";
import type { RunSetupState } from "./runSetup";
import { useEnvironmentPromptsQuery } from "../../app/queries/systems";
import { clampStep, setupReadiness, setupSteps } from "./runSetupSteps";
import "./run-setup.css";
import { useTranslation } from "../../i18n";
import type { RunSetupPageProps } from "./runSetupTypes";

export function RunSetupPage({
  activeStepIndex = 0,
  existingFlows = [],
  existingReports = [],
  initialReportIds = [],
  initialState,
  onStarted,
}: RunSetupPageProps) {
  const { t } = useTranslation();
  const startValidationRunsMutation = useStartValidationRunsMutation();
  // screenshot-policy: nonvisual-query-rewire
  const environmentPromptsQuery = useEnvironmentPromptsQuery();
  const [state, setState] = useState<RunSetupState>(() => ({
    ...(initialState ?? createInitialRunSetup()),
    selectedReportIds: initialReportIds,
  }));
  const includeSystemStep = systemNames(state).length > 1;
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
      selectedSystemName: systemName(environments[0]),
      selectedEnvironment: environments[0]?.id ?? "",
      environments,
    }));
  }, [environmentPromptsQuery.data, initialState]);

  const update = (patch: Partial<RunSetupState>) =>
    setState((current) => ({ ...current, ...patch }));
  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const validation = validateRunSetup(state);
      if (validation) throw new Error(validation);
      const result = await startValidationRunsMutation.mutateAsync({
        change_context: buildValidationContext(state),
        environment_key: selectedEnvironmentKey(state),
        flow_ids: state.selectedExistingFlowIds,
        report_ids: state.selectedReportIds,
      });
      await onStarted(result.validation);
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
          <h2 id="setup-step-title">{step.title}</h2>
          <p>{step.description}</p>
        </div>
        <div className="setup-fields setup-flow">
          <RunSetupStep
            flows={existingFlows}
            reports={existingReports}
            state={state}
            step={step.key}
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
