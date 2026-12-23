import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestApi } from "../../../../api-client/apiClient";
import type {
  MissActionKind,
  MissInput,
  MissReport,
} from "../../../../coverage/miss-types";

const missesPath = (systemId: string) =>
  "/systems/" + encodeURIComponent(systemId) + "/miss-reviews";
const missPath = (systemId: string, missId: string) =>
  missesPath(systemId) + "/" + encodeURIComponent(missId);

/**
 * Reads one miss report.
 * @param systemId
 * @param missId
 */
export function useMissReport(systemId: string, missId: string) {
  return useQuery({
    queryKey: ["miss-review", systemId, missId],
    queryFn: () => requestApi<MissReport>(missPath(systemId, missId)),
    enabled: Boolean(systemId) && Boolean(missId),
    retry: false,
  });
}

/**
 * Reports a miss found late. The registry finds the earlier runs and the cause.
 * @param systemId
 */
export function useCreateMiss(systemId: string) {
  return useMutation({
    mutationFn: (input: MissInput) =>
      requestApi<MissReport>(missesPath(systemId), {
        method: "POST",
        body: JSON.stringify(input),
      }),
  });
}

/**
 * Apply an offered action, write your own, or re-run the affected pull requests.
 * Each call returns the updated report, which replaces the cached one.
 * @param systemId
 * @param missId
 */
export function useMissActions(systemId: string, missId: string) {
  const client = useQueryClient();
  const key = ["miss-review", systemId, missId];
  const base = missPath(systemId, missId);
  const store = (report: MissReport) => client.setQueryData(key, report);
  const apply = useMutation({
    mutationFn: (actionId: string) =>
      requestApi<MissReport>(
        base + "/actions/" + encodeURIComponent(actionId) + "/apply",
        { method: "POST" },
      ),
    onSuccess: store,
  });
  const write = useMutation({
    mutationFn: (input: { kind: MissActionKind; detail: string }) =>
      requestApi<MissReport>(base + "/actions", {
        method: "POST",
        body: JSON.stringify({
          kind: input.kind,
          title: input.detail.slice(0, 80),
          detail: input.detail,
        }),
      }),
    onSuccess: store,
  });
  const rerun = useMutation({
    mutationFn: () =>
      requestApi<{ started: { run_id: string; pr_number: number }[] }>(
        base + "/rerun",
        { method: "POST" },
      ),
  });
  return { apply, write, rerun };
}
