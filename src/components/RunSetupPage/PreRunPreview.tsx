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
        <span className={`receipt-state ${canStart ? "ready" : "missing"}`}>{canStart ? "Ready" : "Missing input"}</span>
      </div>
      <ReceiptChecklist onJump={onJump} readiness={readiness} />
      <dl className="preview-grid compact">
        <dt><HelpLabel help="The selected Environment provides the target site and startup context for every Run in this Validation.">{t("wf.setup.chooseEnvironment")}</HelpLabel></dt>
        <dd>{preview.environment}</dd>
        <dt><HelpLabel help="Access context tells reviewers whether private/authenticated setup influenced what the agent could inspect.">Access</HelpLabel></dt>
        <dd>{preview.accessPolicy}</dd>
        <dt><HelpLabel help="The mission is the user journey or risk the agent will evaluate before producing Report findings and Evidence.">{t("wf.setup.mission")}</HelpLabel></dt>
        <dd>{preview.mission}</dd>
        <dt><HelpLabel help="Each Flow becomes one backend-started Run. The grouped result becomes one reviewable Validation receipt.">{t("wf.setup.flows")}</HelpLabel></dt>
        <dd>{flowCount}</dd>
        <dt><HelpLabel help="System policy controls who may trigger this Validation and view the resulting Report and Evidence.">{t("wf.settings.accessPolicy")}</HelpLabel></dt>
        <dd>System policy</dd>
        <dt><HelpLabel help="Agent count controls how many bounded agents can inspect a Flow. The Report still presents a single reviewer-friendly outcome.">Agents</HelpLabel></dt>
        <dd>{preview.agentCount ?? "Default"}</dd>
      </dl>
      <PreviewList help="Report questions are the exact prompts the reviewer expects answered after the Runs finish. They keep findings concrete instead of generic." title="Report questions" items={preview.questions} />
      <PreviewList help="Evidence expected lists the proof the agent should capture so humans can inspect what happened, what failed, and what is uncertain." title="Evidence expected" items={preview.evidence} />
      {error && <div className="error">{error}</div>}
      <button className="start-run-button" disabled={!canStart} type="button" onClick={onStart}>
        {busy ? `${t("wf.setup.startValidation")}…` : t("wf.setup.startValidation")}
      </button>
      <SetupHelp label={t("wf.setup.startValidation")}>This action calls the unified backend trigger. The backend validates context first, starts one Run per Flow, attaches them to one review surface, and then returns the grouped Report context.</SetupHelp>
      <p className="receipt-footnote">Creates a Validation report for this Flow bundle after the Runs start.</p>
      <RunPhases />
    </section>
  );
}

function ReceiptChecklist({ onJump, readiness }: { onJump?: (index: number) => void; readiness: SetupReadiness }) {
  const items: { key: SetupStepKey; label: string; ready: boolean; step: number }[] = [
    { key: "change", label: "Change context", ready: readiness.change, step: 0 },
    { key: "environment", label: "System environment", ready: readiness.environment, step: 1 },
    { key: "mission", label: "Agent mission", ready: readiness.mission, step: 2 },
    { key: "report", label: "Report contract", ready: readiness.report, step: 4 },
  ];
  return (
    <ul className="receipt-checklist">
      {items.map((item) => (
        <li className={item.ready ? "ready" : "missing"} key={item.key}>
          <span>{item.ready ? "✓" : "!"}</span>
          <button disabled={!onJump || item.ready} type="button" onClick={() => onJump?.(item.step)}>
            {item.ready ? item.label : `Fix ${item.label.toLowerCase()}`}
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
  return (
    <div className="run-phases">
      <strong>After start</strong>
      <ol>
        <li>Queued</li>
        <li>Starting agent</li>
        <li>Running checks</li>
        <li>Collecting evidence</li>
        <li>Report ready</li>
      </ol>
    </div>
  );
}
