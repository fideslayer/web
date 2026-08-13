import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { Flow } from "../../api";

const queryKeys = {
  flows: ["flows"] as const,
  runs: ["runs"] as const,
};

export function useFlowsQuery() {
  return useQuery({ queryKey: queryKeys.flows, queryFn: api.listFlows });
}

export function useFlowQuery(flowId: string) {
  return useQuery({
    queryKey: [...queryKeys.flows, flowId],
    queryFn: () => api.getFlow(flowId),
    enabled: Boolean(flowId),
  });
}

export function useRunsQuery() {
  return useQuery({
    queryKey: queryKeys.runs,
    queryFn: api.listRuns,
    refetchInterval: (query) =>
      query.state.data?.some((run) => run.status === "running") ? 2_000 : false,
  });
}

export function useCreateFlowMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (flow: Omit<Flow, "id" | "created_at">) => api.createFlow(flow),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.flows }),
  });
}

export function useUpdateFlowMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      flowId,
      ...flow
    }: { flowId: string } & Pick<Flow, "name" | "goal">) =>
      api.updateFlow(flowId, flow),
    onSuccess: (flow) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.flows }),
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.flows, flow.id],
        }),
      ]),
  });
}

export function useDeleteFlowMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (flowId: string) => api.deleteFlow(flowId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.flows }),
  });
}

export function useStartRunMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      flowId,
      environmentKey,
    }: {
      flowId: string;
      environmentKey?: string | null;
    }) => api.startRun(flowId, environmentKey),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.runs }),
        queryClient.invalidateQueries({ queryKey: queryKeys.flows }),
      ]),
  });
}
