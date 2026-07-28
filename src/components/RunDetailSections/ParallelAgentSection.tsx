import type { Evidence } from "../../api";

const verdictLabel: Record<Evidence["parent_review"]["verdict"], string> = {
  blocked: "Blocked",
  degraded: "Degraded",
  needs_human_review: "Needs human review",
  pass: "Pass",
};

export function ParallelAgentSection({ evidence }: { evidence: Evidence }) {
  const { parallelism, parent_review: parentReview } = evidence;

  return (
    <section>
      <h2>Parallel agents</h2>
      <div className={`parallel-review ${parentReview.verdict}`}>
        <strong>{verdictLabel[parentReview.verdict]}</strong>
        <span>{parentReview.summary}</span>
        <small>
          {parallelism.agent_policy.effective_agent_count} of {parallelism.agent_policy.requested_agent_count} requested agents
        </small>
      </div>
      <ul className="agent-outcomes">
        {parentReview.agent_outcomes.map((outcome) => (
          <li key={outcome.agent_run_id}>
            <strong>{outcome.role.replaceAll("_", " ")}</strong>
            <span>{outcome.status.replaceAll("_", " ")}</span>
            {outcome.verdict && <span>{outcome.verdict.replaceAll("_", " ")}</span>}
            {outcome.summary && <small>{outcome.summary}</small>}
            {outcome.degraded_reason && <small>{outcome.degraded_reason.replaceAll("_", " ")}</small>}
          </li>
        ))}
      </ul>
      {parentReview.merge_notes.length > 0 && (
        <ul className="merge-notes">
          {parentReview.merge_notes.map((note) => (
            <li key={note}>{note.replaceAll("_", " ")}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
