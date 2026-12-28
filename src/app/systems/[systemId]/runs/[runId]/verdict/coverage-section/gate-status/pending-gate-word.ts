import { useRunEvidenceQuery } from "../../../../../../../queries/runDetails";
import { unfinishedWordOf, type UnfinishedWord } from "./coverage-gate-state";

/** What a pending gate can show: a word, or why there is no word yet. */
export type PendingGateWord =
  | { kind: "word"; word: UnfinishedWord }
  | { kind: "loading" }
  | { kind: "error"; error: unknown; errorUpdatedAt: number; retry: () => void }
  | { kind: "unknown" };

/**
 * Picks RUNNING or PENDING for a pending gate. The gate can name another run of the same
 * commit than the one in the URL, so a working run of either one shows RUNNING.
 * @param runId the run in the URL
 * @param gateRunId the run the gate names
 * @param pending whether the gate is pending; both runs are re-read only then
 */
export function usePendingGateWord(
  runId: string,
  gateRunId: string | undefined,
  pending: boolean,
) {
  const otherId = pending && gateRunId !== runId ? (gateRunId ?? "") : "";
  const own = useRunEvidenceQuery(runId, { waiting: pending });
  const other = useRunEvidenceQuery(otherId, { waiting: pending });
  return {
    evidence: own.data,
    otherEvidence: other.data,
    ownRead: own,
    otherRead: other,
    pendingWord: wordOf(own, otherId ? other : null),
  };
}

type RunRead = ReturnType<typeof useRunEvidenceQuery>;

function wordOf(own: RunRead, other: RunRead | null): PendingGateWord {
  const reads = other ? [own, other] : [own];
  const words = reads.map((read) =>
    read.data ? unfinishedWordOf(read.data.run.status) : undefined,
  );
  if (words.includes(null)) return { kind: "unknown" };
  if (words.includes("running")) return { kind: "word", word: "running" };
  const missing = reads.find((read) => !read.data);
  if (!missing) return { kind: "word", word: "pending" };
  if (!missing.isError) return { kind: "loading" };
  return {
    kind: "error",
    error: missing.error,
    errorUpdatedAt: missing.errorUpdatedAt,
    retry: () => void missing.refetch(),
  };
}
