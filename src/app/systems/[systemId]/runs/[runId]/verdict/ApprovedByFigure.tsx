import type { Evidence } from "../../../../../../apiTypes";
import { ActorName } from "../../../../../../components/ActorName/ActorName";
import { useApproverLine } from "../../../../../../components/CoverageVerdict/use-approver-line";
import { useTranslation } from "../../../../../../i18n";

/** Who approved a Go run, by first name. Renders nothing when nobody reviewed it. */
export function ApprovedByFigure({
  evidence,
}: {
  evidence: Evidence | undefined;
}) {
  const { t } = useTranslation();
  const approver = useApproverLine(evidence);
  if (!approver) return null;
  return (
    <div className="run-verdict-figure">
      <ActorName name={approver} via={null} />
      <span className="run-verdict-muted">
        {t("ui.enforcementOff.approvedBy")}
      </span>
    </div>
  );
}
