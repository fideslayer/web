import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import type { reportContext } from "./reportResult";
import type { deriveRunTiming } from "./runTiming";

type ReportDetailsProperties = {
  context: ReturnType<typeof reportContext>;
  timing: ReturnType<typeof deriveRunTiming>;
};

export function ReportDetails({ context, timing }: ReportDetailsProperties) {
  const { t } = useTranslation();

  return (
    <>
      <details className="report-disclosure">
        <summary>{t("ui.report.runContext")}</summary>
        <dl className="report-context-grid">
          <dt>
            <HelpLabel help={t("ui.report.change")}>
              {t("ui.report.change")}
            </HelpLabel>
          </dt>
          <dd>{t(context.change)}</dd>
          <dt>
            <HelpLabel help={t("ui.report.environment")}>
              {t("ui.report.environment")}
            </HelpLabel>
          </dt>
          <dd>{context.environment ?? t("ui.report.unknownEnvironment")}</dd>
          <dt>
            <HelpLabel help={t("ui.report.goal")}>
              {t("ui.report.goal")}
            </HelpLabel>
          </dt>
          <dd>{context.goal ?? t("ui.report.unknownInstructions")}</dd>
        </dl>
      </details>
      <details className="report-disclosure">
        <summary>{t("ui.report.runTiming")}</summary>
        <dl className="report-context-grid">
          <dt>{t("ui.report.started")}</dt>
          <dd>{timing.started}</dd>
          <dt>{t("ui.report.finished")}</dt>
          <dd>{timing.finished}</dd>
          <dt>{t("ui.report.reviewed")}</dt>
          <dd>{timing.reviewed}</dd>
        </dl>
      </details>
    </>
  );
}
