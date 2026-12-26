import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";

const queryKeys = {
  evidence: (runId: string) => ["run-evidence", runId] as const,
  runs: ["runs"] as const,
};

function isActiveEvidence(evidence: { run: { status: string } } | undefined) {
  const status = evidence?.run.status;
  return status === "running" || status === "initializing";
}

/**
 * How often to re-read a run: fast while it works, slow while a page waits for it to start.
 * @param evidence
 * @param waiting
 */
export function evidenceInterval(
  evidence: { run: { status: string } } | undefined,
  waiting?: boolean,
) {
  if (isActiveEvidence(evidence)) return 2_000;
  return waiting && evidence?.run.status === "ready" ? 10_000 : false;
}

/**
 * The evidence request of one run, shared so every page reads the same cache entry.
 * @param runId
 */
export function evidenceQuery(runId: string) {
  return {
    queryKey: queryKeys.evidence(runId),
    queryFn: () => api.getEvidence(runId),
  };
}

/**
 * @param runId
 * @param options `waiting` also re-reads a ready run, so the page sees it start
 */
export function useRunEvidenceQuery(
  runId: string,
  options: { waiting?: boolean } = {},
) {
  return useQuery({
    ...evidenceQuery(runId),
    enabled: Boolean(runId),
    refetchInterval: (query) =>
      evidenceInterval(query.state.data, options.waiting),
  });
}

function useInvalidateRunDetails() {
  const queryClient = useQueryClient();
  return (runId: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.runs }),
      queryClient.invalidateQueries({ queryKey: queryKeys.evidence(runId) }),
    ]);
}

export function useReviewRunMutation() {
  const invalidateRunDetails = useInvalidateRunDetails();
  return useMutation({
    mutationFn: ({
      runId,
      decision,
      note,
    }: {
      runId: string;
      decision: "pass" | "block" | "exception";
      note: string;
    }) => api.review(runId, decision, note),
    onSuccess: (_, { runId }) => invalidateRunDetails(runId),
  });
}

export function useArchiveRunMutation() {
  const invalidateRunDetails = useInvalidateRunDetails();
  return useMutation({
    mutationFn: ({ runId, archive }: { runId: string; archive: boolean }) =>
      archive ? api.archiveRun(runId) : api.unarchiveRun(runId),
    onSuccess: (_, { runId }) => invalidateRunDetails(runId),
  });
}

export function useDeleteRunMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (runId: string) => api.deleteRun(runId),
    onSuccess: (_, runId) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.runs }),
        queryClient.removeQueries({ queryKey: queryKeys.evidence(runId) }),
      ]),
  });
}

export function useStopRunMutation() {
  const invalidateRunDetails = useInvalidateRunDetails();
  return useMutation({
    mutationFn: (runId: string) => api.stopRun(runId),
    onSuccess: (_, runId) => invalidateRunDetails(runId),
  });
}
