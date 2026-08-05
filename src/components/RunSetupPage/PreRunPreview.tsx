import type { SetupReadiness, SetupStepKey } from "./runSetupSteps";
import type { RunPreview } from "./runSetup";
import { HelpLabel, SetupHelp } from "./SetupHelp";
import { useTranslation } from "../../i18n";

interface Props {
  busy: boolean;
  error: string | null;
  flowCount: number;
  preview: RunPreview;
  readiness: SetupReadiness;
  onJump?: (index: number) => void;
  onStart: () => void;
}

export function PreRunPreview({ busy, error, flowCount, preview, readiness, onJump, onStart }: Props) {
  const { t } = useTranslation();
  const canStart = readiness.environment && readiness.mission && !busy;
  return (
    <section className="setup-preview run-receipt">
      <div className="receipt-header">
        <div>
          <p className="eyebrow">{t("wf.setup.review")} · {t("wf.setup.report")}</p>
          <h2><HelpLabel help="The receipt is the final human check before runtime starts. It shows the Environment, Flow bundle, Report questions, and Evidence expectations that will shape the Validation output.">{t("wf.setup.ready")}</HelpLabel></h2>
        </div>
        <span className={`receipt-state ${canStart ? "ready" : "missing"}`}>{canStart ? t("wf.setup.ready") : t("wf.setup.review")}</span>
      </div>
      <ReceiptChecklist onJump={onJump} readiness={readiness} />
      <dl className="preview-grid compact">
        <dt><HelpLabel help="The selected Environment provides the target site and startup context for every Run in this Validation.">{t("wf.setup.chooseEnvironment")}</HelpLabel></dt>
        <dd>{preview.environment}</dd>
        <dt><HelpLabel help={t("wf.settings.accessPolicy")}>{t("wf.settings.accessPolicy")}</HelpLabel></dt>
        <dd>{preview.accessPolicy}</dd>
        <dt><HelpLabel help="The mission is the user journey or risk the agent will evaluate before producing Report findings and Evidence.">{t("wf.setup.mission")}</HelpLabel></dt>
        <dd>{preview.mission}</dd>
        <dt><HelpLabel help="Each Flow becomes one backend-started Run. The grouped result becomes one reviewable Validation receipt.">{t("wf.setup.flows")}</HelpLabel></dt>
        <dd>{flowCount}</dd>
        <dt><HelpLabel help="System policy controls who may trigger this Validation and view the resulting Report and Evidence.">{t("wf.settings.accessPolicy")}</HelpLabel></dt>
        <dd>{t("wf.settings.accessPolicy")}</dd>
        <dt><HelpLabel help={t("wf.setup.agentCount")}>{t("wf.setup.agentCount")}</HelpLabel></dt>
        <dd>{preview.agentCount ?? t("wf.setup.agentCount")}</dd>
      </dl>
      <PreviewList help={t("wf.setup.report")} title={t("wf.setup.report")} items={preview.questions} />
      <PreviewList help={t("wf.setup.flows")} title={t("wf.setup.flows")} items={preview.evidence} />
      {error && <div className="error">{error}</div>}
      <button className="start-run-button" disabled={!canStart} type="button" onClick={onStart}>
        {busy ? `${t("wf.setup.startValidation")}…` : t("wf.setup.startValidation")}
      </button>
      <SetupHelp label={t("wf.setup.startValidation")}>{t("wf.setup.reviewStart")}</SetupHelp>
      <p className="receipt-footnote">{t("wf.setup.report")}</p>
      <RunPhases />
    </section>
  );
}

function ReceiptChecklist({ onJump, readiness }: { onJump?: (index: number) => void; readiness: SetupReadiness }) {
  const { t } = useTranslation();
  const items: { key: SetupStepKey; label: string; ready: boolean; step: number }[] = [
    { key: "change", label: t("wf.setup.changeContext"), ready: readiness.change, step: 0 },
    { key: "environment", label: t("wf.setup.chooseEnvironment"), ready: readiness.environment, step: 1 },
    { key: "mission", label: t("wf.setup.agentMission"), ready: readiness.mission, step: 2 },
    { key: "report", label: t("wf.setup.reportContract"), ready: readiness.report, step: 4 },
  ];
  return (
    <ul className="receipt-checklist">
      {items.map((item) => (
        <li className={item.ready ? "ready" : "missing"} key={item.key}>
          <span>{item.ready ? String.fromCodePoint(0x2713) : String.fromCodePoint(0x21)}</span>
          <button disabled={!onJump || item.ready} type="button" onClick={() => onJump?.(item.step)}>
            {item.ready ? item.label : `${t("wf.setup.review")}: ${item.label}`}
          </button>
        </li>
      ))}
    </ul>
  );
}

function PreviewList({ help, title, items }: { help: string; title: string; items: string[] }) {
  return (
    <div className="receipt-section">
      <strong><HelpLabel help={help}>{title}</HelpLabel></strong>
      <ul className="preview-list">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

function RunPhases() {
  const { t } = useTranslation();
  return (
    <div className="run-phases">
      <strong>{t("wf.setup.startValidation")}</strong>
      <ol>
        <li>{t("ui.report.headlineProgress")}</li>
        <li>{t("ui.coverage.state.running")}</li>
        <li>{t("ui.report.requiredEvidence")}</li>
        <li>{t("ui.report.evidenceDetails")}</li>
        <li>{t("ui.report.headlineReady")}</li>
      </ol>
    </div>
  );
}
