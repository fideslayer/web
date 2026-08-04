import { api } from "../../api";
import type { Run } from "../../api";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";

export function HumanReview({
  note,
  run,
  setNote,
  onDecide,
}: {
  note: string;
  run: Run;
  setNote: (note: string) => void;
  onDecide: (decision: "pass" | "block" | "exception") => void;
}) {
  if (run.status === "running") return null;

  return (
    <section className="review">
      <h2>
        <HelpLabel help="Human review is the final reviewer action for this run. The reviewer uses the Report and Evidence Bundle to pass, block, or grant an exception.">
          Human review
        </HelpLabel>
      </h2>
      {run.review_decision ? (
        <p>
          Marked <span className={`decision ${run.review_decision}`}>{run.review_decision}</span>
          {run.review_note && <> — “{run.review_note}”</>}
          {run.reviewed_at && <> at {run.reviewed_at}</>}
        </p>
      ) : (
        <>
          <textarea
            placeholder="Review note (optional)"
            value={note}
            rows={2}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="actions">
            <button className="pass" onClick={() => onDecide("pass")}>Accept</button>
            <HelpTooltip label="Accept decision">Accept records that the run evidence is good enough for this flow. It contributes to the grouped validation recommendation when this run belongs to a Validation.</HelpTooltip>
            <button className="exception" onClick={() => onDecide("exception")}>Exception</button>
            <HelpTooltip label="Exception decision">Exception records that a human is accepting known risk or incomplete evidence for this run. It should include a review note when possible.</HelpTooltip>
          </div>
        </>
      )}
    </section>
  );
}

export function StopRunButton({ run, onChanged }: { run: Run; onChanged: () => void }) {
  if (run.status !== "running" && run.status !== "initializing") return null;

  return (
    <>
      <button className="danger" onClick={() => api.stopRun(run.id).then(onChanged)}>
        {run.status === "initializing" ? "Stop startup" : "Stop run"}
      </button>
      <HelpTooltip label="Stop run">Stop interrupts an initializing or running agent. Use it when the run is wrong, stuck, or no longer needed; partial evidence may remain for debugging.</HelpTooltip>
    </>
  );
}
