import type { Evidence, RunProgressItem } from "../../api";
import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import "./styles/run-progress-card.css";

type PhaseState = RunProgressItem["state"];
type Translate = ReturnType<typeof useTranslation>["t"];

export function RunProgressCard({ evidence }: { evidence: Evidence }) {
  const { t } = useTranslation();
  const phases = evidence.run_progress;
  const activePhase =
    phases.find((phase) => phase.state === "active") ??
    phases.find((phase) => phase.state === "blocked") ??
    phases.at(-1);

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
        <span className={`run-progress-state ${runProgressState(phases)}`}>
          <span className="run-progress-sr-only">
            {`${phaseStateText(runProgressState(phases), t)}: `}
          </span>
          {runProgressLabel(phases, t("ui.coverage.state.running"))}
        </span>
      </div>
      <ol className="run-progress-steps">
        {phases.map((phase) => (
          <li className={phase.state} key={phase.phase}>
            <span aria-hidden="true">{phaseGlyph(phase.state)}</span>
            <div>
              <strong>
                <span className="run-progress-sr-only">
                  {`${phaseStateText(phase.state, t)}: `}
                </span>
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

function runProgressState(phases: RunProgressItem[]) {
  if (phases.some((phase) => phase.state === "blocked")) return "blocked";
  if (phases.at(-1)?.state === "complete") return "complete";
  return "active";
}

function runProgressLabel(phases: RunProgressItem[], liveLabel: string) {
  const activePhase =
    phases.find((phase) => phase.state === "active") ??
    phases.find((phase) => phase.state === "blocked") ??
    phases.at(-1);
  return activePhase?.label ?? liveLabel;
}

function phaseStateText(state: PhaseState, t: Translate) {
  if (state === "complete") return t("ui.report.stepComplete");
  if (state === "blocked") return t("ui.coverage.state.blocked");
  if (state === "active") return t("ui.coverage.state.running");
  return t("ui.report.stepPending");
}

function phaseGlyph(state: PhaseState) {
  if (state === "complete") return <CheckCircle2 size={16} strokeWidth={2.2} />;
  if (state === "blocked") return <AlertCircle size={16} strokeWidth={2.2} />;
  if (state === "active") return <LoaderCircle size={16} strokeWidth={2.2} />;
  return "";
}
