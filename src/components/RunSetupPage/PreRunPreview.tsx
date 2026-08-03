import type { SetupReadiness, SetupStepKey } from "./runSetupSteps";
import type { RunPreview } from "./runSetup";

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
  const canStart = readiness.environment && readiness.mission && !busy;
  return (
    <section className="setup-preview run-receipt">
      <div className="receipt-header">
        <div>
          <p className="eyebrow">Run receipt · Release Check report</p>
          <h2>Ready to start?</h2>
        </div>
        <span className={`receipt-state ${canStart ? "ready" : "missing"}`}>{canStart ? "Ready" : "Missing input"}</span>
      </div>
      <ReceiptChecklist onJump={onJump} readiness={readiness} />
      <dl className="preview-grid compact">
        <dt>Environment</dt>
        <dd>{preview.environment}</dd>
        <dt>Access</dt>
        <dd>{preview.accessPolicy}</dd>
        <dt>Mission</dt>
        <dd>{preview.mission}</dd>
        <dt>Flows</dt>
        <dd>{flowCount}</dd>
        <dt>Access</dt>
        <dd>System policy</dd>
        <dt>Agents</dt>
        <dd>{preview.agentCount ?? "Default"}</dd>
      </dl>
      <PreviewList title="Report questions" items={preview.questions} />
      <PreviewList title="Evidence expected" items={preview.evidence} />
      {error && <div className="error">{error}</div>}
      <button className="start-run-button" disabled={!canStart} type="button" onClick={onStart}>
        {busy ? "Starting Release Check…" : "Start Release Check"}
      </button>
      <p className="receipt-footnote">Creates a Release Check report for this Flow bundle after the Runs start.</p>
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

function PreviewList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="receipt-section">
      <strong>{title}</strong>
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
