import { FlowProposal } from "../../../../../../../../components/FlowProposal/FlowProposal";
import { PlanView } from "../../../../../../../../components/PlanView/PlanView";
import type {
  PlanArea,
  RunPlan,
} from "../../../../../../../../coverage/plan-types";
import {
  toProposalArea,
  useFlowDraft,
  useProposalActions,
} from "../proposal-queries";

function Proposal({ area, runId }: { area: PlanArea; runId: string }) {
  const draft = useFlowDraft(area);
  const { accept, notApplicable } = useProposalActions(runId);
  if (!draft.data) return null;
  const pending = accept.isPending || notApplicable.isPending;
  return (
    <FlowProposal
      area={toProposalArea(area)}
      draft={draft.data}
      onAccept={() => accept.mutate(area.id)}
      onMarkNotApplicable={(reason) =>
        notApplicable.mutate({ areaId: area.id, reason })
      }
      status={
        pending
          ? "accepting"
          : accept.isError || notApplicable.isError
            ? "error"
            : "idle"
      }
    />
  );
}

/**
 * The saved plan, then a proposal for every area that no flow covers yet.
 * @param props
 * @param props.plan
 * @param props.runId
 */
export function ProposalList({
  plan,
  runId,
}: {
  plan: RunPlan | null | undefined;
  runId: string;
}) {
  const uncovered = (plan?.areas ?? []).filter(
    (area) => area.decision === "uncovered" && area.proposed_flow !== null,
  );
  return (
    <>
      <PlanView plan={plan ?? null} />
      {uncovered.map((area) => (
        <Proposal area={area} key={area.id} runId={runId} />
      ))}
    </>
  );
}
