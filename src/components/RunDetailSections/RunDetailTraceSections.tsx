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
        <HelpLabel help={t("ui.run.help.containerSnapshot")}>
          {t("ui.run.containerSnapshot")}
        </HelpLabel>
      </h2>
      <p className="report">
        {t("ui.run.container")}: {snapshot.name}
        {"\n"}
        {t("ui.run.image")}: {snapshot.image}
        {"\n"}
        {t("ui.run.status")}: {snapshot.status}
        {"\n"}
        {t("ui.run.command")}: {snapshot.command_line}
        {"\n"}
        {t("ui.run.exitCode")}: {snapshot.exit_code ?? t("ui.run.notAvailable")}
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
        <HelpLabel help={t("ui.run.help.langsmith")}>
          {t("ui.run.langsmith")}
        </HelpLabel>
      </h2>
      <p className="report">
        {langsmith.enabled
          ? t("ui.run.tracingEnabled")
          : t("ui.run.tracingDisabled")}
        {"\n"}
        {t("ui.run.project")}: {langsmith.project}
        {langsmith.endpoint
          ? `\n${t("ui.report.endpoint")}: ${langsmith.endpoint}`
          : ""}
        {langsmithTraceHref ? (
          <>
            {"\n"}
            <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
              {t("ui.runLinks.langsmithTrace")}
            </a>
          </>
        ) : langsmith.url ? (
          <>{`\n${t("ui.run.langsmithPendingHint")}`}</>
        ) : null}
      </p>
    </section>
  );
}
