import { useTranslation } from "../../../i18n";
import type { SetupStep } from "../setup-steps/runSetupSteps";

export function SetupStepper({
  activeStep,
  onSelect,
  steps,
}: {
  activeStep: number;
  onSelect: (index: number) => void;
  steps: SetupStep[];
}) {
  const { t } = useTranslation();
  return (
    <ol className="setup-stepper" aria-label={t("wf.setup.runSetup")}>
      {steps.map((step, index) => (
        <li className={stepClass(step, index, activeStep)} key={step.key}>
          <button
            aria-current={index === activeStep ? "step" : undefined}
            type="button"
            onClick={() => onSelect(index)}
          >
            <span>{step.ready ? String.fromCodePoint(0x2713) : index + 1}</span>
            <strong>{t(step.label)}</strong>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function WizardControls({
  activeStep,
  canContinue,
  onStepChange,
  stepCount,
}: {
  activeStep: number;
  canContinue: boolean;
  onStepChange: (index: number) => void;
  stepCount: number;
}) {
  const { t } = useTranslation();
  const isLast = activeStep === stepCount - 1;
  return (
    <div className="wizard-controls">
      <button
        disabled={activeStep === 0}
        type="button"
        onClick={() => onStepChange(activeStep - 1)}
      >
        {t("wf.setup.back")}
      </button>
      <button
        disabled={!canContinue || isLast}
        type="button"
        onClick={() => onStepChange(activeStep + 1)}
      >
        {isLast ? t("wf.setup.reviewStart") : t("wf.setup.continue")}
      </button>
    </div>
  );
}

function stepClass(step: SetupStep, index: number, activeStep: number) {
  if (index === activeStep) return "active";
  return step.ready ? "done" : "pending";
}
