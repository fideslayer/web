import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { StartValidationRunsRequest } from "../../apiTypes";

const queryKeys = {
  validations: ["validations"] as const,
};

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
