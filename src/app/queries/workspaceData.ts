import { useQuery } from "@tanstack/react-query";
import { api } from "../../api";

const queryKeys = {
  validations: ["validations"] as const,
  schedules: ["schedules"] as const,
  systemSchedules: (systemId: string) =>
    ["system-schedules", systemId] as const,
};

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
