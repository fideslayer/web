import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { components as registryComponents } from "../../generated/registry";

type EnvironmentRef = registryComponents["schemas"]["EnvironmentRef"];

const queryKeys = {
  flows: ["flows"] as const,
  flowVersions: (flowId: string) => ["flow-versions", flowId] as const,
  reports: ["reports"] as const,
  runs: ["runs"] as const,
};

export function useFlowsQuery() {
  return useQuery({ queryKey: queryKeys.flows, queryFn: api.listFlows });
}

export function useReportsQuery() {
  return useQuery({ queryKey: queryKeys.reports, queryFn: api.listReports });
}

export function useFlowQuery(flowId: string) {
  return useQuery({
    queryKey: [...queryKeys.flows, flowId],
    queryFn: () => api.getFlow(flowId),
    enabled: Boolean(flowId),
  });
}

export function useFlowVersionsQuery(flowId: string) {
  return useQuery({
    queryKey: queryKeys.flowVersions(flowId),
    queryFn: () => api.listFlowVersions(flowId),
    enabled: Boolean(flowId),
  });
}

export function useSystemReportsQuery(systemId: string | null | undefined) {
  return useQuery({
    queryKey: [...queryKeys.reports, systemId],
    queryFn: api.listReports,
    enabled: Boolean(systemId),
    select: (reports) =>
      reports.filter((report) => report.system_id === systemId),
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
    mutationFn: api.createFlow,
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
    }: Parameters<typeof api.updateFlow>[1] & {
      flowId: string;
    }) => api.updateFlow(flowId, flow),
    onSuccess: (flow) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.flows }),
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.flows, flow.id],
        }),
      ]),
  });
}

export function useCreateFlowVersionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createFlowVersion,
    onSuccess: (_, flowId) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.flows, flowId],
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.flowVersions(flowId),
        }),
      ]),
  });
}

export function useStartRunMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      flowId,
      environment,
    }: {
      flowId: string;
      environment?: EnvironmentRef | null;
    }) => api.startRun(flowId, environment),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.runs }),
        queryClient.invalidateQueries({ queryKey: queryKeys.flows }),
      ]),
  });
}
