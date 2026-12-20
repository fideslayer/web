// Registry draft contract for uncovered areas (POST plan/areas/{id}/flow-draft, accept-flow, not-applicable).
type EvidenceKind = "screenshot" | "build_log" | "test_summary" | "text";

export type ProposalArea = {
  area_id: string;
  title: string;
  files: string[];
  decision: "covered" | "uncovered" | "not_applicable";
  not_applicable_reason: string | null;
  proposed_flow: {
    flow_id: string;
    name: string;
    state: "draft" | "accepted";
  } | null;
};

/** What the agent drafted for the area (flow-draft request body). */
export type FlowDraft = {
  name: string;
  instructions: string;
  evidence_requirements: { step_key: string; kind: EvidenceKind }[];
};

/** The one view the proposal shows, from the area decision. */
export function proposalView(
  area: ProposalArea,
): "proposal" | "accepted" | "not-applicable" {
  if (area.decision === "not_applicable") return "not-applicable";
  return area.decision === "covered" && area.proposed_flow?.state === "accepted"
    ? "accepted"
    : "proposal";
}
