import type { Evidence } from "../../../api";
import { useTranslation } from "../../../i18n";
import type { TranslationKey } from "../../../i18n";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";

const statusLabel: Record<
  Evidence["adapter_status"]["adapter_status"],
  TranslationKey
> = {
  available: "ui.coverage.reasonReady",
  degraded: "ui.report.headlineIncomplete",
  unavailable: "ui.report.headlineBlocked",
  not_applicable: "ui.report.requiredEvidence",
};

export function AdapterStatusSection({
  status,
}: {
  status: Evidence["adapter_status"];
}) {
  const { t } = useTranslation();
  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <div className={`adapter-status ${status.adapter_status}`}>
        <strong>{t(statusLabel[status.adapter_status])}</strong>
        <span>
          {status.job_status === "not_applicable"
            ? t("ui.report.requiredEvidence")
            : `${t("ui.report.runContext")} ${status.job_status.replaceAll("_", " ")}`}
        </span>
        <small>
          {t("ui.report.requiredEvidence")}{" "}
          {status.artifact_status.replaceAll("_", " ")}
        </small>
      </div>
      <dl className="adapter-status-grid">
        {status.namespace && (
          <>
            <dt>{t("ui.report.runContext")}</dt>
            <dd>{status.namespace}</dd>
          </>
        )}
        {status.job_name && (
          <>
            <dt>{t("ui.report.runContext")}</dt>
            <dd>{status.job_name}</dd>
          </>
        )}
        {status.pod_status_summary && (
          <>
            <dt>{t("ui.report.evidenceDetails")}</dt>
            <dd>{status.pod_status_summary}</dd>
          </>
        )}
        {status.reason && (
          <>
            <dt>{t("wf.detail.reason")}</dt>
            <dd>{status.reason.replaceAll("_", " ")}</dd>
          </>
        )}
        {status.message && (
          <>
            <dt>{t("ui.report.why")}</dt>
            <dd>{status.message}</dd>
          </>
        )}
        {status.last_transition_at && (
          <>
            <dt>{t("ui.report.finished")}</dt>
            <dd>{status.last_transition_at}</dd>
          </>
        )}
      </dl>
      {status.diagnostic_refs.length > 0 && (
        <ul className="diagnostic-refs">
          {status.diagnostic_refs.map((ref) => (
            <li key={ref}>{ref}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
