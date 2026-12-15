import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "../../../../../../i18n";
import {
  runVerdictText,
  type RunVerdictTranslationKey,
} from "./run-verdict.translation";
import { useSearchParams } from "next/navigation";
import { requestApi } from "../../../../../../apiClient";
import type {
  ArtifactReference,
  Evidence,
  Run,
  RunProgressItem,
} from "../../../../../../apiTypes";

export type RunVerdictState =
  "no-run" | "not-run-yet" | "running" | "go" | "no-go" | "pending-review";

export const RUN_VERDICT_WORD: Record<RunVerdictState, string> = {
  "no-run": "NO RUN",
  "not-run-yet": "NOT RUN YET",
  running: "RUNNING",
  go: "GO",
  "no-go": "NO-GO",
  "pending-review": "PENDING",
};

/** The registry gate verdict for one commit, read from GET /api/v1/systems/{id}/pr-validations?sha=. */
export type GateVerdict = {
  status: string;
  run_id: string;
  pull_request?: { url: string } | null;
};

/**
 * Maps one Run to the verdict word. Run lifecycle words come from the Run. A finished Run
 * shows GO or NO-GO only when the registry gate verdict for this commit names this Run.
 * Anything else stays PENDING: the browser never recomputes the gate.
 * @param run
 * @param gate
 */
export function resolveRunVerdictState(
  run: Run | null | undefined,
  gate?: GateVerdict | null,
): RunVerdictState {
  if (!run) return "no-run";
  if (run.status === "ready") return "not-run-yet";
  if (run.status === "initializing" || run.status === "running")
    return "running";
  if (gate && gate.run_id === run.id) {
    if (gate.status === "approved") return "go";
    if (gate.status === "failed" || gate.status === "rejected") return "no-go";
  }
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
 * Reads the registry gate verdict for the commit named by ?sha=. Without a full SHA there is
 * no gate verdict to show, so the query stays off.
 * @param systemId
 */
export function useGateVerdictQuery(systemId: string) {
  const commitSha = useSearchParams()?.get("sha") ?? "";
  return useQuery({
    queryKey: ["pr-validation", systemId, commitSha],
    queryFn: () =>
      requestApi<GateVerdict>(
        "/systems/" +
          encodeURIComponent(systemId) +
          "/pr-validations?sha=" +
          encodeURIComponent(commitSha),
      ),
    enabled: Boolean(systemId) && /^[0-9a-f]{40}$/.test(commitSha),
    retry: false,
    refetchInterval: (query) =>
      query.state.data?.status === "pending" ? 10000 : false,
  });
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
