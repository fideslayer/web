import type { Evidence, RunProgressItem } from "../../api";
import { VisuallyHidden } from "@mantine/core";
import {
  AlertCircle,
  CheckCircle2,
  CircleMinus,
  LoaderCircle,
} from "lucide-react";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import { endedEarly } from "../../run-types/runStatus";
import "./styles/run-progress-card.css";

type StepState = RunProgressItem["state"] | "incomplete";
type Translate = ReturnType<typeof useTranslation>["t"];

export function RunProgressCard({ evidence }: { evidence: Evidence }) {
  const { t } = useTranslation();
  const { status } = evidence.run;
  const ended = status === "done" || endedEarly(status);
  const steps = evidence.run_progress.map((phase, index, phases) => ({
    ...phase,
    state: ended ? endedStepState(phase, phases.slice(index + 1)) : phase.state,
  }));
  const current = steps.find((step) => step.state === "active") ?? steps.at(-1);
  // The label of an early end ("Failed") is the outcome, so it needs no state word.
  const stateText = (step: { phase: string; state: StepState }) => {
    if (step.phase === "report_ready" && endedEarly(status)) return null;
    const text = `${phaseStateText(step.state, t)}: `;
    // No icon says "not completed" clearly, so this word is visible.
    if (step.state === "incomplete") return text;
    return <VisuallyHidden component="span">{text}</VisuallyHidden>;
  };

  return (
    <section
      className="run-progress-card"
      aria-label={t("ui.report.headlineProgress")}
    >
      <div className="run-progress-header">
        <div>
          <p className="eyebrow">
            <HelpLabel help={t("ui.report.evidenceDetails")}>
              {t("ui.report.headlineProgress")}
            </HelpLabel>
          </p>
          <h2>{current?.label ?? t("ui.report.headlineProgress")}</h2>
          <p>{current?.detail ?? t("ui.report.confidenceLoading")}</p>
        </div>
        <span className={`run-progress-state ${current?.state ?? "active"}`}>
          {current && stateText(current)}
          {current?.label ?? t("ui.report.stepRunning")}
        </span>
      </div>
      <ol className="run-progress-steps">
        {steps.map((step) => (
          <li className={step.state} key={step.phase}>
            <span aria-hidden="true">{phaseGlyph(step.state)}</span>
            <div>
              <strong>
                {stateText(step)}
                {step.label}
              </strong>
              {showsDetail(step) && <small>{step.detail}</small>}
              {step.proof && <em>{step.proof}</em>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// The registry has no "Starting agent" record for a local agent. A step before a completed step is complete, also with no record.
// Any other "pending" on an ended run has no record, so it must not read as work to come.
function endedStepState(
  { phase, state }: RunProgressItem,
  later: RunProgressItem[],
): StepState {
  const passed = later.some(
    (next) => next.phase !== "report_ready" && next.state === "complete",
  );
  if (passed && phase !== "report_ready") return "complete";
  return state === "pending" ? "incomplete" : state;
}

// The detail tells of work in progress, which is wrong for a step that the run did not finish. The report step tells the outcome.
function showsDetail(step: { phase: string; state: StepState }) {
  if (step.phase === "report_ready") return true;
  return step.state !== "incomplete" && step.state !== "blocked";
}

function phaseStateText(state: StepState, t: Translate) {
  if (state === "complete") return t("ui.report.stepComplete");
  if (state === "blocked") return t("ui.report.stepBlocked");
  if (state === "active") return t("ui.report.stepRunning");
  if (state === "incomplete") return t("ui.report.stepIncomplete");
  return t("ui.report.stepPending");
}

function phaseGlyph(state: StepState) {
  if (state === "complete") return <CheckCircle2 size={16} strokeWidth={2.2} />;
  if (state === "blocked") return <AlertCircle size={16} strokeWidth={2.2} />;
  if (state === "active") return <LoaderCircle size={16} strokeWidth={2.2} />;
  if (state === "incomplete")
    return <CircleMinus size={16} strokeWidth={2.2} />;
  return "";
}
