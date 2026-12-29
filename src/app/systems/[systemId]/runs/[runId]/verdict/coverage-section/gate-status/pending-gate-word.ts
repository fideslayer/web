import { useEffect, useRef } from "react";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { useRunEvidenceQuery } from "../../../../../../../queries/runDetails";
import {
  operationLogText,
  registryTraceId,
  type CoverageOperation,
} from "../error-state/coverage-error-cause";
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
 * @param hasTable whether the registry returned a coverage table; without one the older page shows
 */
export function usePendingGateWord(
  runId: string,
  gateRunId: string | undefined,
  pending: boolean,
  hasTable: boolean,
) {
  const otherId = pending && gateRunId !== runId ? (gateRunId ?? "") : "";
  const own = useRunEvidenceQuery(runId, { waiting: pending });
  const other = useRunEvidenceQuery(otherId, { waiting: pending });
  const pendingWord = wordOf(own, otherId ? other : null);
  const shown = shownReads(hasTable, pending, own, other, pendingWord);
  useLogHiddenFailure(own, shown.own);
  useLogHiddenFailure(other, shown.other);
  return {
    evidence: own.data,
    otherEvidence: other.data,
    ownRead: own,
    otherRead: other,
    pendingWord,
  };
}

type RunRead = ReturnType<typeof useRunEvidenceQuery>;

/** Which failed reads the page shows. A failed read that is not shown is logged. */
function shownReads(
  hasTable: boolean,
  pending: boolean,
  own: RunRead,
  other: RunRead,
  word: PendingGateWord,
) {
  if (!hasTable || !pending) return { own: true, other: false };
  if (word.kind === "error") {
    return { own: !own.data, other: Boolean(own.data) };
  }
  if (word.kind === "word") {
    return { own: own.isError, other: !own.isError && Boolean(other.data) };
  }
  return { own: false, other: false };
}

/** Logs a failed read once per failure, when the page does not show that failure. */
function useLogHiddenFailure(read: RunRead, shown: boolean) {
  const handled = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!read.isError || read.errorUpdatedAt === handled.current) return;
    handled.current = read.errorUpdatedAt;
    if (shown) return;
    const error = read.error;
    const operation: CoverageOperation = read.data
      ? "run details refresh"
      : "run details read";
    console.error(operationLogText(operation), {
      trace_id: error instanceof ApiError ? registryTraceId(error.body) : null,
      operation,
      status: error instanceof ApiError ? error.status : null,
      cause: error instanceof Error ? error.name : null,
    });
  }, [read.isError, read.errorUpdatedAt, shown]);
}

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
