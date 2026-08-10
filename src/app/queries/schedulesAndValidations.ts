import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { Schedule } from "../../api";
import type { StartValidationRunsRequest } from "../../apiTypes";

const queryKeys = {
  schedules: ["schedules"] as const,
  validations: ["validations"] as const,
};

export function useSchedulesQuery() {
  return useQuery({
    queryKey: queryKeys.schedules,
    queryFn: api.listSchedules,
  });
}

export function useValidationsQuery() {
  return useQuery({
    queryKey: queryKeys.validations,
    queryFn: api.listValidations,
  });
}

export function useCreateSystemScheduleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      systemId,
      schedule,
    }: {
      systemId: string;
      schedule: Pick<
        Schedule,
        "flow_id" | "environment_key" | "local_time" | "timezone"
      >;
    }) => api.createSystemSchedule(systemId, schedule),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules }),
  });
}

export function useToggleScheduleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (schedule: Schedule) =>
      schedule.enabled
        ? api.pauseSchedule(schedule.id, "Paused from client")
        : api.resumeSchedule(schedule.id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules }),
  });
}

export function useStartValidationRunsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: StartValidationRunsRequest) =>
      api.startValidationRuns(request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.validations }),
        queryClient.invalidateQueries({ queryKey: ["runs"] }),
      ]),
  });
}
