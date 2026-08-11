import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";

type RuntimeFailure = NonNullable<
  Evidence["manager"]["last_result"]
>["failure"];

export function RunRuntimeFailure({ failure }: { failure: RuntimeFailure }) {
  const { t } = useTranslation();
  if (!failure) return null;

  return (
    <section className="failure-card">
      <h2>{t("wf.detail.reason")}</h2>
      <p className="report">
        {failure.reason}
        {"\n"}
        {t("ui.report.change")}: {failure.category}
        {failure.browser_trace_reason
          ? `\n${failure.browser_trace_reason}`
          : ""}
        {failure.evidence
          ? `\n${t("ui.report.requiredEvidence")}: ${failure.evidence}`
          : ""}
      </p>
    </section>
  );
}
