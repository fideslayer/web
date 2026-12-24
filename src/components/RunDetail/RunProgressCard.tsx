import type { Evidence, Run, RunProgressItem } from "../../api";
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
  const steps = evidence.run_progress.map((phase) => ({
    ...phase,
    state: stepState(phase, status, ended),
  }));
  const current =
    (ended ? undefined : steps.find((step) => step.state === "active")) ??
    steps.at(-1);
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
              <small>{step.detail}</small>
              {step.proof && <em>{step.proof}</em>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// The registry marks the first unfinished step active and the report step complete, also for an ended run and for a partial report.
function stepState(
  phase: RunProgressItem,
  status: Run["status"],
  ended: boolean,
): StepState {
  if (phase.phase === "report_ready") {
    if (endedEarly(status)) return "blocked";
    if (!ended && phase.state === "complete") return "active";
  }
  if (ended && (phase.state === "active" || phase.state === "pending"))
    return "incomplete";
  return phase.state;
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
