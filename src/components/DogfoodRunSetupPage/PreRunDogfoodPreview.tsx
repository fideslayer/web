import type { SetupReadiness } from "./DogfoodRunSetupPage";
import type { DogfoodPreview } from "./dogfoodSetup";

interface Props {
  busy: boolean;
  error: string | null;
  flowCount: number;
  preview: DogfoodPreview;
  readiness: SetupReadiness;
  onStart: () => void;
}

export function PreRunDogfoodPreview({ busy, error, flowCount, preview, readiness, onStart }: Props) {
  const canStart = readiness.environment && readiness.mission && !busy;
  return (
    <section className="setup-preview run-receipt">
      <div className="receipt-header">
        <div>
          <p className="eyebrow">Run receipt</p>
          <h2>Ready to start?</h2>
        </div>
        <span className={`receipt-state ${canStart ? "ready" : "missing"}`}>{canStart ? "Ready" : "Missing input"}</span>
      </div>
      <ReceiptChecklist readiness={readiness} />
      <dl className="preview-grid compact">
        <dt>Environment</dt>
        <dd>{preview.environment}</dd>
        <dt>Mission</dt>
        <dd>{preview.mission}</dd>
        <dt>Flows</dt>
        <dd>{flowCount}</dd>
        <dt>Agents</dt>
        <dd>{preview.agentCount ?? "Default"}</dd>
      </dl>
      <PreviewList title="Report questions" items={preview.questions} />
      <PreviewList title="Evidence expected" items={preview.evidence} />
      {error && <div className="error">{error}</div>}
      <button className="start-run-button" disabled={!canStart} type="button" onClick={onStart}>
        {busy ? "Starting run…" : "Start run"}
      </button>
      <RunPhases />
    </section>
  );
}

function ReceiptChecklist({ readiness }: { readiness: SetupReadiness }) {
  const items = [
    ["Change context", readiness.change],
    ["Environment URL", readiness.environment],
    ["Agent mission", readiness.mission],
    ["Report contract", readiness.report],
  ] as const;
  return (
    <ul className="receipt-checklist">
      {items.map(([label, ready]) => (
        <li className={ready ? "ready" : "missing"} key={label}>
          <span>{ready ? "✓" : "!"}</span>
          {label}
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
