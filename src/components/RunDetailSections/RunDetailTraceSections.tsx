import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export function ContainerSnapshot({
  snapshot,
}: {
  snapshot: Evidence["manager"]["current"];
}) {
  const { locale, t } = useTranslation();
  if (!snapshot) return null;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <p className="report">
        {t("ui.report.runContext")}: {snapshot.name}
        {"\n"}
        {t("ui.report.evidenceDetails")}: {snapshot.image}
        {"\n"}
        {t("ui.report.confidence")}: {snapshot.status}
        {"\n"}
        {t("ui.report.why")}: {snapshot.command_line}
        {"\n"}
        {t("wf.detail.reason")}:{" "}
        {snapshot.exit_code ?? t("ui.report.headlineIncomplete")}
        {"\n"}
        {t("ui.report.started")}:{" "}
        {new Date(snapshot.started_at).toLocaleString(locale)}
        {snapshot.finished_at
          ? `\n${t("ui.report.finished")}: ${new Date(snapshot.finished_at).toLocaleString(locale)}`
          : ""}
      </p>
    </section>
  );
}

export function LangSmithSection({
  langsmith,
  langsmithTraceHref,
}: {
  langsmith: Evidence["langsmith"];
  langsmithTraceHref: string | null | false | undefined;
}) {
  const { t } = useTranslation();
  if (!langsmith) return null;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <p className="report">
        {t("ui.report.evidenceDetails")}:{" "}
        {langsmith.enabled
          ? t("ui.coverage.reasonReady")
          : t("ui.report.headlineBlocked")}
        {"\n"}
        {t("ui.report.runContext")}: {langsmith.project}
        {langsmith.endpoint
          ? `\n${t("ui.report.endpoint")}: ${langsmith.endpoint}`
          : ""}
        {langsmithTraceHref ? (
          <>
            {"\n"}
            <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
              {t("ui.report.evidenceDetails")}
            </a>
          </>
        ) : langsmith.url ? (
          <>{`\n${t("ui.report.confidenceLoading")}`}</>
        ) : null}
      </p>
    </section>
  );
}
