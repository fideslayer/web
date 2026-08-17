import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { Evidence } from "../../api";

const queryKeys = {
  evidence: (runId: string) => ["run-evidence", runId] as const,
  runs: ["runs"] as const,
};

function isActiveEvidence(evidence: Evidence | undefined) {
  const status = evidence?.run.status;
  return status === "running" || status === "initializing";
}

export function useRunEvidenceQuery(runId: string) {
  return useQuery({
    queryKey: queryKeys.evidence(runId),
    queryFn: () => api.getEvidence(runId),
    enabled: Boolean(runId),
    refetchInterval: (query) =>
      isActiveEvidence(query.state.data) ? 2_000 : false,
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
