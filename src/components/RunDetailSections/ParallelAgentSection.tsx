import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

const verdictLabel: Record<
  Evidence["parent_review"]["verdict"],
  | "ui.review.exception"
  | "ui.review.accept"
  | "ui.review.title"
  | "ui.review.marked"
> = {
  blocked: "ui.review.exception",
  degraded: "ui.review.marked",
  needs_human_review: "ui.review.title",
  pass: "ui.review.accept",
};

export function ParallelAgentSection({ evidence }: { evidence: Evidence }) {
  const { t } = useTranslation();
  const { parallelism, parent_review: parentReview } = evidence;
  const keyedOutcomes = withOccurrenceKeys(
    parentReview.agent_outcomes,
    (outcome) => `${outcome.agent_run_id}-${outcome.role}`,
  );
  const keyedNotes = withOccurrenceKeys(
    parentReview.merge_notes,
    (note) => note,
  );

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.runContext")}>
          {t("ui.report.runContext")}
        </HelpLabel>
      </h2>
      <div className={`parallel-review ${parentReview.verdict}`}>
        <strong>{t(verdictLabel[parentReview.verdict])}</strong>
        <span>{parentReview.summary}</span>
        <small>
          {parallelism.agent_policy.effective_agent_count} /{" "}
          {parallelism.agent_policy.requested_agent_count}{" "}
          {t(
            parallelism.agent_policy.requested_agent_count === 1
              ? "ui.runs.agentLabel"
              : "ui.runs.agents",
          )}
        </small>
      </div>
      <ul className="agent-outcomes">
        {keyedOutcomes.map(({ item: outcome, key }) => (
          <li key={key}>
            <strong>{outcome.role.replaceAll("_", " ")}</strong>
            <span>{outcome.status.replaceAll("_", " ")}</span>
            {outcome.verdict && (
              <span>{outcome.verdict.replaceAll("_", " ")}</span>
            )}
            {outcome.summary && <small>{outcome.summary}</small>}
            {outcome.degraded_reason && (
              <small>{outcome.degraded_reason.replaceAll("_", " ")}</small>
            )}
          </li>
        ))}
      </ul>
      {parentReview.merge_notes.length > 0 && (
        <ul className="merge-notes">
          {keyedNotes.map(({ item: note, key }) => (
            <li key={key}>{note.replaceAll("_", " ")}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

function withOccurrenceKeys<T>(items: T[], keyFor: (item: T) => string) {
  const counts = new Map<string, number>();
  return items.map((item) => {
    const baseKey = keyFor(item);
    const occurrence = counts.get(baseKey) ?? 0;
    counts.set(baseKey, occurrence + 1);
    return { item, key: `${baseKey}-${String(occurrence)}` };
  });
}
