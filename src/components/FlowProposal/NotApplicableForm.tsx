import { useState } from "react";
import { useFlowProposalText } from "./flow-proposal.translation";

/** The reason is required: a not-applicable record without one hides a gap. */
export function NotApplicableForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (reason: string) => void;
}) {
  const t = useFlowProposalText();
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);
  return (
    <form
      className="flow-proposal-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (reason.trim() === "") return setMissing(true);
        onSubmit(reason.trim());
      }}
    >
      <label htmlFor="fp-reason">{t("ui.flowProposal.reasonLabel")}</label>
      <textarea
        aria-describedby={missing ? "fp-reason-error" : undefined}
        aria-invalid={missing}
        id="fp-reason"
        onChange={(event) => setReason(event.target.value)}
        rows={3}
        value={reason}
      />
      {missing ? (
        <p className="flow-proposal-error" id="fp-reason-error" role="alert">
          {t("ui.flowProposal.reasonRequired")}
        </p>
      ) : null}
      <div className="flow-proposal-actions">
        <button className="flow-proposal-primary" type="submit">
          {t("ui.flowProposal.saveNotApplicable")}
        </button>
        <button
          className="flow-proposal-secondary"
          onClick={onCancel}
          type="button"
        >
          {t("ui.flowProposal.cancel")}
        </button>
      </div>
    </form>
  );
}
