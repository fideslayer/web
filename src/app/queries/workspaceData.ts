import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import { registryClient } from "../../generated/registry-client";
import type { SystemRecord } from "../../systems";

const queryKeys = {
  systems: ["systems"] as const,
  validations: ["validations"] as const,
  systemSchedules: (systemId: string) =>
    ["system-schedules", systemId] as const,
};

export function useSystemsQuery() {
  return useQuery({
    queryKey: queryKeys.systems,
    queryFn: async (): Promise<SystemRecord[]> => {
      const { response } = await registryClient.GET("/api/v1/systems", {});
      if (!response.ok) {
        throw new Error(
          `Registry returned HTTP ${String(response.status)} while loading Systems.`,
        );
      }
      const systems = (await response.json()) as SystemRecord[];
      if (!Array.isArray(systems)) {
        throw new Error(
          "Registry returned an invalid persisted System collection.",
        );
      }
      return systems;
    },
  });
}

export interface SystemCreateInput {
  name: string;
  workspaceId: string;
}

export function useCreateSystemMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, workspaceId }: SystemCreateInput) => {
      const { data, response } = await registryClient.POST("/api/v1/systems", {
        body: { name, workspace_id: workspaceId },
      });
      if (!response.ok) {
        throw new Error(
          `Registry returned HTTP ${String(response.status)} while creating the System.`,
        );
      }
      const system = data as SystemRecord | undefined;
      if (!system?.id || !system.name) {
        throw new Error("Registry returned an invalid persisted System.");
      }
      return system;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.systems }),
  });
}

export function useValidationsQuery() {
  return useQuery({
    queryKey: queryKeys.validations,
    queryFn: api.listValidations,
  });
}

export function useSystemSchedulesQuery(systemId: string) {
  return useQuery({
    queryKey: queryKeys.systemSchedules(systemId),
    queryFn: () => api.listSystemSchedules(systemId),
    enabled: Boolean(systemId),
  });
}
