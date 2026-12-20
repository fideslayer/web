import type { Run } from "../../api";
import { RUN_VERDICT_WORD } from "../systems/[systemId]/runs/[runId]/verdict/run-verdict-state";

export type RunListVerdict = "go" | "no-go";

/**
 * The list has only the review decision recorded on each run. The per-commit
 * gate verdict (run-verdict-state.ts) needs a commit sha, so the list does not read it.
 */
/**
 * Reads the GO or NO-GO verdict a run list row shows. Only a recorded review
 * decision counts; every other run has no verdict yet and shows its status.
 * @param run
 */
export function runListVerdict(
  run: Pick<Run, "review_decision">,
): RunListVerdict | null {
  if (run.review_decision === "pass") return "go";
  if (run.review_decision === "block") return "no-go";
  return null;
}

/**
 * Returns the word shown for a verdict.
 * @param verdict
 */
export function runListVerdictWord(verdict: RunListVerdict) {
  return RUN_VERDICT_WORD[verdict];
}
