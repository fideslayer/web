import type { SetupReadiness } from "../setup-steps/runSetupSteps";
import type { RunPreview } from "../runSetup";
import { HelpLabel, SetupHelp } from "../setup-steps/SetupHelp";
import { RunReceiptDetails } from "./RunReceiptDetails";
import { ReceiptChecklist, RunPhases } from "./RunReceiptSections";
import { useTranslation } from "../../../i18n";

interface Props {
  busy: boolean;
  error: string | null;
  flowCount: number;
  reportCount: number;
  preview: RunPreview;
  readiness: SetupReadiness;
  onJump?: (index: number) => void;
  onStart: () => void;
}

export function PreRunPreview({
  busy,
  error,
  flowCount,
  reportCount,
  preview,
  readiness,
  onJump,
  onStart,
}: Props) {
  const { t } = useTranslation();
  const canStart =
    readiness.environment && readiness.flows && readiness.report && !busy;
  return (
    <section className="setup-preview run-receipt">
      <div className="receipt-header">
        <div>
          <p className="eyebrow">
            {t("wf.setup.review")} · {t("wf.setup.report")}
          </p>
          <h2>
            <HelpLabel help="The receipt is the final human check before runtime starts. It shows the System, Flow bundle, Report questions, and Evidence expectations that will shape the Validation output.">
              {t("wf.setup.ready")}
            </HelpLabel>
          </h2>
        </div>
        <span className={`receipt-state ${canStart ? "ready" : "missing"}`}>
          {canStart ? t("wf.setup.ready") : t("wf.setup.review")}
        </span>
      </div>
      <ReceiptChecklist onJump={onJump} readiness={readiness} />
      <RunReceiptDetails
        flowCount={flowCount}
        preview={preview}
        reportCount={reportCount}
      />
      {error && <div className="error">{error}</div>}
      <button
        className="start-run-button"
        disabled={!canStart}
        type="button"
        onClick={onStart}
      >
        {busy
          ? `${t("wf.setup.startValidation")}…`
          : t("wf.setup.startValidation")}
      </button>
      <SetupHelp label={t("wf.setup.startValidation")}>
        {t("wf.setup.reviewStart")}
      </SetupHelp>
      <p className="receipt-footnote">{t("wf.setup.report")}</p>
      <RunPhases />
    </section>
  );
}
