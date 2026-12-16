import type { RunStepResult } from "../../../../../../../apiTypes";
import { toSecondsText } from "./flow-page-model";
import {
  type FlowPageTranslationKey,
  useFlowPageText,
} from "./flow-page.translation";

const STEP_LABEL = {
  passed: "ui.flowPage.stepPassed",
  failed: "ui.flowPage.stepFailed",
  skipped: "ui.flowPage.stepSkipped",
} as const satisfies Record<RunStepResult["status"], FlowPageTranslationKey>;

export type FlowStepsProps = {
  steps: RunStepResult[];
};

/**
 * All steps of one flow in order. Failed steps are red, skipped steps grey.
 * @param props the steps of the flow
 * @returns the steps list
 */
export function FlowSteps({ steps }: FlowStepsProps) {
  const t = useFlowPageText();
  return (
    <section className="flow-page-steps">
      <h2 className="run-report-label">{t("ui.flowPage.stepsLabel")}</h2>
      <ol>
        {steps.map((step, index) => (
          <li
            key={step.key}
            className={`flow-page-step flow-page-step-${step.status}`}
          >
            <span className="flow-page-step-number">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{step.key}</span>
            <span>
              {typeof step.duration_ms === "number"
                ? t("ui.flowPage.seconds", {
                    seconds: toSecondsText(step.duration_ms),
                  })
                : null}
            </span>
            <span>{t(STEP_LABEL[step.status])}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
