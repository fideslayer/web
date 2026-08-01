import type { ReleaseCheckSynthesis } from "../../apiTypes";

type EvidenceMatrix = NonNullable<ReleaseCheckSynthesis["evidence_matrix"]>;

interface ReleaseSynthesisCardProps {
  synthesis: ReleaseCheckSynthesis | null;
}

export function ReleaseSynthesisCard({ synthesis }: ReleaseSynthesisCardProps) {
  return (
    <section className="agent-synthesis-card">
      <div className="section-heading-row synthesis-heading">
        <h2>Agent synthesis</h2>
        <span>After suite reports complete</span>
      </div>
      <p className="eyebrow">Full report conclusions · Evidence requirements matrix</p>
      <p>{synthesis?.summary ?? "Waiting for every Flow Run report before preparing the full Release Report."}</p>
      {synthesis ? <SynthesisList title="Conclusions" items={synthesis.conclusions} /> : null}
      {synthesis ? <SynthesisList title="Blockers" items={synthesis.blockers} /> : null}
      {synthesis ? <SynthesisList title="Gaps" items={synthesis.gaps} /> : null}
      {synthesis ? <EvidenceRequirementsMatrix rows={synthesis.evidence_matrix ?? []} /> : null}
      {synthesis ? <SynthesisList title="Open questions" items={synthesis.open_questions} /> : null}
    </section>
  );
}

function SynthesisList({ items, title }: { items: string[]; title: string }) {
  return (
    <div className="synthesis-list">
      <strong>{title}</strong>
      {items.length === 0 ? <p className="muted">None called out.</p> : null}
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  );
}

function EvidenceRequirementsMatrix({ rows }: { rows: EvidenceMatrix }) {
  return (
    <div className="evidence-requirements-matrix">
      <strong>Evidence requirements matrix</strong>
      {rows.length === 0 ? <p className="muted">No Flow-owned evidence requirements were configured.</p> : null}
      {rows.map((row) => (
        <div className={`evidence-requirement-row ${row.status}`} key={`${row.flow_id}-${row.requirement}`}>
          <span>{row.requirement}</span>
          <span>{row.status === "satisfied" ? "Satisfied" : "Missing evidence"}</span>
          <small>{row.evidence_refs.length ? row.evidence_refs.join(", ") : row.flow_id}</small>
        </div>
      ))}
    </div>
  );
}
