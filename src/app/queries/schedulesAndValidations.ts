import { literal } from "../../type-assertions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { Schedule } from "../../api";
import type { StartValidationRunsRequest } from "../../apiTypes";

const queryKeys = {
  schedules: literal(["schedules"]),
  validations: literal(["validations"]),
};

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
