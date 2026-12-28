import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../../../../../api";
import { requestApi } from "../../../../../../../api-client/apiClient";
import type {
  FlowDraft,
  ProposalArea,
} from "../../../../../../../coverage/flow-proposal-types";
import type { PlanArea } from "../../../../../../../coverage/plan-types";

/**
 * Maps a plan area to the shape the proposal component reads.
 * @param area
 */
export function toProposalArea(area: PlanArea): ProposalArea {
  return {
    area_id: area.id,
    title: area.title,
    files: area.files,
    decision: area.decision,
    not_applicable_reason: area.not_applicable_reason,
    proposed_flow: area.proposed_flow,
  };
}

/**
 * Reads the drafted flow: its instructions, and the evidence it requires. Requirements
 * come from a later registry route, so a failed read shows none instead of an error.
 * @param area
 */
export function useFlowDraft(area: PlanArea) {
  const flowId = area.proposed_flow?.flow_id ?? "";
  return useQuery({
    queryKey: ["flow-draft", flowId],
    enabled: Boolean(flowId),
    retry: false,
    queryFn: async (): Promise<FlowDraft> => {
      const flow = await api.getFlow(flowId);
      const requirements = await requestApi<FlowDraft["evidence_requirements"]>(
        "/flows/" + encodeURIComponent(flowId) + "/evidence-requirements",
      ).catch(() => []);
      return {
        name: area.proposed_flow?.name ?? flow.name,
        instructions: flow.instructions,
        evidence_requirements: requirements,
      };
    },
  });
}

/**
 * Accept the drafted flow, or mark the area not applicable, then reload the run.
 * @param runId
 */
export function useProposalActions(runId: string) {
  const client = useQueryClient();
  const base = (areaId: string) =>
    "/runs/" +
    encodeURIComponent(runId) +
    "/plan/areas/" +
    encodeURIComponent(areaId);
  const reload = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ["run-evidence", runId] }),
      client.invalidateQueries({ queryKey: ["pr-validation"] }),
    ]);
  const accept = useMutation({
    mutationFn: (areaId: string) =>
      requestApi<PlanArea>(base(areaId) + "/accept-flow", { method: "POST" }),
    onSuccess: reload,
  });
  const notApplicable = useMutation({
    mutationFn: (input: { areaId: string; reason: string }) =>
      requestApi<PlanArea>(base(input.areaId) + "/not-applicable", {
        method: "POST",
        body: JSON.stringify({ reason: input.reason }),
      }),
    onSuccess: reload,
  });
  return { accept, notApplicable };
}
