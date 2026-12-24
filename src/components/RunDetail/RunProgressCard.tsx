import type { Evidence, RunProgressItem } from "../../api";
import { VisuallyHidden } from "@mantine/core";
import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import "./styles/run-progress-card.css";

type PhaseState = RunProgressItem["state"];
type Translate = ReturnType<typeof useTranslation>["t"];

const ENDED_EARLY: ReadonlySet<string> = new Set([
  "failed",
  "blocked",
  "stopped",
]);

export function RunProgressCard({ evidence }: { evidence: Evidence }) {
  const { t } = useTranslation();
  const phases = evidence.run_progress;
  const activePhase =
    phases.find((phase) => phase.state === "active") ??
    phases.find((phase) => phase.state === "blocked") ??
    phases.at(-1);
  // The registry completes the report step of every ended run; its label ("Failed") is then the outcome.
  const isOutcome = (phase: RunProgressItem) =>
    phase.phase === "report_ready" && ENDED_EARLY.has(evidence.run.status);
  const stateOf = (phase: RunProgressItem): PhaseState =>
    isOutcome(phase) ? "blocked" : phase.state;
  const stateText = (phase: RunProgressItem) =>
    isOutcome(phase) ? null : (
      <VisuallyHidden component="span">
        {`${phaseStateText(phase.state, t)}: `}
      </VisuallyHidden>
    );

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
          <h2>{activePhase?.label ?? t("ui.report.headlineProgress")}</h2>
          <p>{activePhase?.detail ?? t("ui.report.confidenceLoading")}</p>
        </div>
        <span
          className={`run-progress-state ${activePhase ? stateOf(activePhase) : "active"}`}
        >
          {activePhase && stateText(activePhase)}
          {activePhase?.label ?? t("ui.report.stepRunning")}
        </span>
      </div>
      <ol className="run-progress-steps">
        {phases.map((phase) => (
          <li className={stateOf(phase)} key={phase.phase}>
            <span aria-hidden="true">{phaseGlyph(stateOf(phase))}</span>
            <div>
              <strong>
                {stateText(phase)}
                {phase.label}
              </strong>
              <small>{phase.detail}</small>
              {phase.proof && <em>{phase.proof}</em>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function phaseStateText(state: PhaseState, t: Translate) {
  if (state === "complete") return t("ui.report.stepComplete");
  if (state === "blocked") return t("ui.report.stepBlocked");
  if (state === "active") return t("ui.report.stepRunning");
  return t("ui.report.stepPending");
}

function phaseGlyph(state: PhaseState) {
  if (state === "complete") return <CheckCircle2 size={16} strokeWidth={2.2} />;
  if (state === "blocked") return <AlertCircle size={16} strokeWidth={2.2} />;
  if (state === "active") return <LoaderCircle size={16} strokeWidth={2.2} />;
  return "";
}
