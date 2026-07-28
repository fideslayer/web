import type { DogfoodPreview } from "./dogfoodSetup";

interface Props {
  preview: DogfoodPreview;
}

export function PreRunDogfoodPreview({ preview }: Props) {
  return (
    <section className="setup-preview">
      <p className="eyebrow">Pre-run preview</p>
      <h2>Confirm the dogfood run</h2>
      <dl className="preview-grid">
        <dt>Change</dt>
        <dd>{preview.change}</dd>
        <dt>Environment</dt>
        <dd>{preview.environment}</dd>
        <dt>Mission</dt>
        <dd>{preview.mission}</dd>
        <dt>Context</dt>
        <dd>{preview.context}</dd>
        <dt>Agents</dt>
        <dd>{preview.agentCount ?? "Default"}</dd>
      </dl>
      <PreviewList title="Report questions" items={preview.questions} />
      <PreviewList title="Evidence expected" items={preview.evidence} />
      <p className="muted">After start, the run opens in the existing review command center.</p>
    </section>
  );
}

function PreviewList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <strong>{title}</strong>
      <ul className="preview-list">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}
