import { api } from "../../api";
import type { Run } from "../../api";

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
      <h2>Human review</h2>
      {run.review_decision ? (
        <p>
          Marked <span className={`decision ${run.review_decision}`}>{run.review_decision}</span>
          {run.review_note && <> — “{run.review_note}”</>}
          {run.reviewed_at && <> at {run.reviewed_at}</>}
        </p>
      ) : (
        <>
          <textarea placeholder="Review note (optional)" value={note} rows={2} onChange={(e) => setNote(e.target.value)} />
          <div className="actions">
            <button className="pass" onClick={() => onDecide("pass")}>Pass</button>
            <button className="exception" onClick={() => onDecide("exception")}>Exception</button>
          </div>
        </>
      )}
    </section>
  );
}

export function StopRunButton({ run, onChanged }: { run: Run; onChanged: () => void }) {
  if (run.status !== "running" && run.status !== "initializing") return null;

  return (
    <button className="danger" onClick={() => api.stopRun(run.id).then(onChanged)}>
      {run.status === "initializing" ? "Stop startup" : "Stop run"}
    </button>
  );
}
