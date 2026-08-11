import { useQuery } from "@tanstack/react-query";
import { api } from "../../api";
import { registryClient } from "../../generated/registry-client";
import type { SystemRecord } from "../../systems";

const queryKeys = {
  systems: ["systems"] as const,
  validations: ["validations"] as const,
  schedules: ["schedules"] as const,
  systemSchedules: (systemId: string) =>
    ["system-schedules", systemId] as const,
};

export function useSystemsQuery() {
  return useQuery({
    queryKey: queryKeys.systems,
    queryFn: async (): Promise<SystemRecord[]> => {
      const { response } = await registryClient.GET("/api/v1/systems", {});
      if (!response.ok) {
        throw new Error(`Registry returned HTTP ${String(response.status)} while loading Systems.`);
      }
      const systems = await response.json() as SystemRecord[];
      if (!Array.isArray(systems)) {
        throw new Error("Registry returned an invalid persisted System collection.");
      }
      return systems;
    },
  });
}

export function useValidationsQuery() {
  return useQuery({
    queryKey: queryKeys.validations,
    queryFn: api.listValidations,
  });
}

export function useSchedulesQuery() {
  return useQuery({
    queryKey: queryKeys.schedules,
    queryFn: api.listSchedules,
  });
}

export function useSystemSchedulesQuery(systemId: string) {
  return useQuery({
    queryKey: queryKeys.systemSchedules(systemId),
    queryFn: () => api.listSystemSchedules(systemId),
    enabled: Boolean(systemId),
  });
}
