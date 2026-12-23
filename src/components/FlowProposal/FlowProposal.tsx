import { useState } from "react";
import {
  proposalView,
  type FlowDraft,
  type ProposalArea,
} from "../../coverage/flow-proposal-types";
import { NotApplicableForm } from "./NotApplicableForm";
import { useFlowProposalText } from "./flow-proposal.translation";
import "./flow-proposal.css";
import "./flow-proposal-rtl.css";

export type FlowProposalProps = {
  area: ProposalArea;
  draft: FlowDraft;
  /** "accepting" while the registry call runs; "error" shows the failure and keeps the buttons. */
  status?: "idle" | "accepting" | "error";
  onAccept: () => void;
  onMarkNotApplicable: (reason: string) => void;
};

/** An uncovered area ends with an accepted flow or a not-applicable record; this asks for one. */
export function FlowProposal({
  area,
  draft,
  status = "idle",
  onAccept,
  onMarkNotApplicable,
}: FlowProposalProps) {
  const t = useFlowProposalText();
  const [asking, setAsking] = useState(false);
  const view = proposalView(area);
  const busy = status === "accepting";
  const state =
    view === "accepted"
      ? t("ui.flowProposal.stateAccepted")
      : view === "not-applicable"
        ? t("ui.flowProposal.stateNotApplicable")
        : busy
          ? t("ui.flowProposal.stateAccepting")
          : t("ui.flowProposal.stateProposed");
  return (
    <section className="flow-proposal" aria-labelledby={`fp-${area.area_id}`}>
      <p className="flow-proposal-kicker">{t("ui.flowProposal.uncovered")}</p>
      <h2 className="flow-proposal-title" id={`fp-${area.area_id}`}>
        {area.title}
      </h2>
      <p className="flow-proposal-files">{area.files.join(", ")}</p>
      <p className="flow-proposal-state" role="status">
        {state}
      </p>
      {view === "not-applicable" ? (
        <p>{area.not_applicable_reason}</p>
      ) : (
        <>
          <h3 className="flow-proposal-kicker">
            {t("ui.flowProposal.proposedFlow")}
          </h3>
          <p>
            <b>{draft.name}</b>
          </p>
          <p>{draft.instructions}</p>
          <h3 className="flow-proposal-kicker">
            {t("ui.flowProposal.evidence")}
          </h3>
          <ul className="flow-proposal-evidence">
            {draft.evidence_requirements.map((item) => (
              <li key={item.step_key}>
                {t(`ui.flowProposal.kind.${item.kind}`)} · {item.step_key}
              </li>
            ))}
          </ul>
        </>
      )}
      {status === "error" ? (
        <p className="flow-proposal-error" role="alert">
          {t("ui.flowProposal.error")}
        </p>
      ) : null}
      {view === "proposal" && !asking ? (
        <div className="flow-proposal-actions">
          <button
            className="flow-proposal-primary"
            disabled={busy}
            onClick={onAccept}
            type="button"
          >
            {t("ui.flowProposal.accept")}
          </button>
          <button
            className="flow-proposal-secondary"
            disabled={busy}
            onClick={() => setAsking(true)}
            type="button"
          >
            {t("ui.flowProposal.markNotApplicable")}
          </button>
        </div>
      ) : null}
      {view === "proposal" && asking ? (
        <NotApplicableForm
          onCancel={() => setAsking(false)}
          onSubmit={onMarkNotApplicable}
        />
      ) : null}
    </section>
  );
}
