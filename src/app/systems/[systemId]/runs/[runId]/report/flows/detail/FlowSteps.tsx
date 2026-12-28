import { useEffect } from "react";
import type { RunStepResult } from "../../../../../../../../apiTypes";
import {
  StepRow,
  type StepRowResult,
} from "../../../../../../../../components/StepRow/StepRow";
import { formatTime } from "../../../../../../../../components/VideoPlayer/VideoPlayer";
import {
  type FlowPageTranslationKey,
  useFlowPageText,
} from "../text/flow-page.translation";

const STEP_LABEL = {
  passed: "ui.flowPage.stepPassed",
  failed: "ui.flowPage.stepFailed",
  skipped: "ui.flowPage.stepSkipped",
} as const satisfies Record<RunStepResult["status"], FlowPageTranslationKey>;

const STEP_RESULT = {
  passed: "pass",
  failed: "fail",
  skipped: "pending",
} as const satisfies Record<RunStepResult["status"], StepRowResult>;

export type FlowStepsProps = {
  steps: RunStepResult[];
};

/**
 * All steps of one flow in order, as design-system step rows.
 * A skipped step shows its status word where the duration would be.
 * @param props the steps of the flow
 * @returns the steps list
 */
export function FlowSteps({ steps }: FlowStepsProps) {
  const t = useFlowPageText();
  // The flow page loads its data async, so this list mounts after the first paint: scroll to the linked step now.
  useEffect(() => {
    const scrollToHash = () => {
      const id = window.location.hash.slice(1);
      if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, []);
  return (
    <section className="flow-page-steps">
      <h2 className="run-report-label">{t("ui.flowPage.stepsLabel")}</h2>
      <ol>
        {steps.map((step, index) => {
          let duration = "";
          if (step.status === "skipped") duration = t(STEP_LABEL.skipped);
          else if (typeof step.duration_ms === "number")
            duration = formatTime(step.duration_ms / 1000);
          return (
            <li id={`step-${index + 1}`} key={step.key}>
              <StepRow
                number={String(index + 1).padStart(2, "0")}
                name={step.key}
                duration={duration}
                result={STEP_RESULT[step.status]}
                resultLabel={t(STEP_LABEL[step.status])}
              />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
