import { useTranslation } from "../../../../../../i18n";
import {
  runVerdictText,
  type RunVerdictTranslationKey,
} from "./translations/run-verdict.translation";
import type { GateState, GateVerdict } from "./run-verdict-gate";
import type {
  ArtifactReference,
  Evidence,
  Run,
  RunProgressItem,
} from "../../../../../../apiTypes";

export type RunVerdictState =
  | "no-run"
  | "not-run-yet"
  | "running"
  | "go"
  | "no-go"
  | "pending-review"
  | "gate-loading"
  | "gate-error"
  | "load-error";

export const RUN_VERDICT_WORD: Record<RunVerdictState, string> = {
  "no-run": "NO RUN",
  "not-run-yet": "NOT RUN YET",
  running: "RUNNING",
  go: "GO",
  "no-go": "NO-GO",
  "pending-review": "PENDING",
  // Loading and error show a line in the body, not a verdict word.
  "gate-loading": "",
  "gate-error": "",
  "load-error": "",
};

/**
 * Maps one Run to the verdict word. Run lifecycle words come from the Run. A finished Run
 * with no ?sha= shows the Run's own review: pass is GO, block is NO-GO, none is PENDING.
 * With ?sha= the registry gate is the source: while it loads or fails the page says so, and
 * a 404 no_run falls back to the Run's own review. The browser never recomputes the gate.
 * @param run
 * @param gate
 */
export function resolveRunVerdictState(
  run: Run | null | undefined,
  gate: GateState = { kind: "idle" },
): RunVerdictState {
  if (!run) return "no-run";
  if (run.status === "ready") return "not-run-yet";
  if (run.status === "initializing" || run.status === "running")
    return "running";
  if (gate.kind === "loading") return "gate-loading";
  if (gate.kind === "error") return "gate-error";
  if (gate.kind === "verdict") return gateVerdictState(gate.verdict, run.id);
  return reviewVerdictState(run.review_decision);
}

// The gate names this Run, or it says nothing about this Run yet.
function gateVerdictState(gate: GateVerdict, runId: string): RunVerdictState {
  if (gate.run_id !== runId) return "pending-review";
  if (gate.status === "approved") return "go";
  if (gate.status === "failed" || gate.status === "rejected") return "no-go";
  return "pending-review";
}

// The Run's own review decision. The registry records "pass" or "block"; no decision is PENDING.
function reviewVerdictState(decision: Run["review_decision"]): RunVerdictState {
  if (decision === "pass") return "go";
  if (decision === "block") return "no-go";
  return "pending-review";
}

const TERMINAL_RUN_STATUSES = new Set<string>(["done", "stopped", "failed"]);

/**
 * Adds the Figma "Complete" phase (83:242) after the registry's five phases. The registry has no
 * such phase, so it is done exactly when the Run status is terminal.
 * @param progress
 * @param status
 * @param label
 */
export function withCompletePhase(
  progress: readonly RunProgressItem[],
  status: string | undefined,
  label: string,
) {
  const done = status !== undefined && TERMINAL_RUN_STATUSES.has(status);
  return [
    ...progress,
    { phase: "complete", label, state: done ? "complete" : "pending" } as const,
  ];
}

/**
 * Returns the first ready video artifact URL, the bug video when one exists.
 * @param artifacts
 */
export function findBugVideoUrl(
  artifacts: readonly ArtifactReference[] | undefined,
): string | null {
  const video = artifacts?.find(
    (artifact) =>
      artifact.content_type?.startsWith("video/") === true &&
      artifact.status === "ready" &&
      artifact.url != null,
  );
  return video?.url ?? null;
}

/**
 * Last log lines for the live block. Empty when the run wrote no logs yet.
 * @param evidence
 * @param limit
 */
export function liveLogLines(
  evidence: Evidence | null | undefined,
  limit = 5,
): string[] {
  return evidence?.logs.slice(-limit) ?? [];
}

/**
 * Picks the visual tone for a verdict word. Only GO, NO-GO and RUNNING get a colour.
 * @param state
 */
export function verdictTone(state: RunVerdictState | null) {
  return state === "go" || state === "no-go" || state === "running"
    ? state
    : "neutral";
}

/** Returns the verdict translator for the signed-in user's locale. */
export function useRunVerdictText() {
  const { locale } = useTranslation();
  return (
    key: RunVerdictTranslationKey,
    variables?: Record<string, string | number>,
  ) => runVerdictText(locale, key, variables);
}
