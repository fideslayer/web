import type { ReleaseCheckSynthesis } from "../../apiTypes";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

type EvidenceMatrix = NonNullable<ReleaseCheckSynthesis["evidence_matrix"]>;

interface ReleaseSynthesisCardProps {
  synthesis: ReleaseCheckSynthesis | null;
}

export function ReleaseSynthesisCard({ synthesis }: ReleaseSynthesisCardProps) {
  return (
    <section className="agent-synthesis-card">
      <div className="section-heading-row synthesis-heading">
        <h2><HelpLabel help="Agent synthesis is prepared after the suite of Flow Reports completes. It condenses conclusions, blockers, gaps, and Evidence requirements for human review.">Agent synthesis</HelpLabel></h2>
        <span>After suite reports complete</span>
      </div>
      <p className="eyebrow">Full report conclusions · Evidence requirements matrix</p>
      <p>{synthesis?.summary ?? "Waiting for every Flow Run report before preparing the full Validation Report."}</p>
      {synthesis ? <SynthesisList help="Conclusions are the top-line findings from the grouped Flow Reports. Use them as a map to the supporting Evidence, not as an automatic validation decision." title="Conclusions" items={synthesis.conclusions} /> : null}
      {synthesis ? <SynthesisList help="Blockers are issues that should stop the validation from being treated as clean until a human owner resolves or explicitly accepts the risk." title="Blockers" items={synthesis.blockers} /> : null}
      {synthesis ? <SynthesisList help="Gaps are missing or weak Evidence areas that make the Validation Report less certain." title="Gaps" items={synthesis.gaps} /> : null}
      {synthesis ? <EvidenceRequirementsMatrix rows={synthesis.evidence_matrix ?? []} /> : null}
      {synthesis ? <SynthesisList help="Open questions capture ambiguity that still needs human follow-up before a confident validation recommendation." title="Open questions" items={synthesis.open_questions} /> : null}
    </section>
  );
}

function SynthesisList({ help, items, title }: { help: string; items: string[]; title: string }) {
  return (
    <div className="synthesis-list">
      <strong><HelpLabel help={help}>{title}</HelpLabel></strong>
      {items.length === 0 ? <p className="muted">None called out.</p> : null}
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  );
}

function EvidenceRequirementsMatrix({ rows }: { rows: EvidenceMatrix }) {
  return (
    <div className="evidence-requirements-matrix">
      <strong><HelpLabel help="The Evidence requirements matrix shows which Flow-owned proof requirements were satisfied or missing across the run set.">Evidence requirements matrix</HelpLabel></strong>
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
