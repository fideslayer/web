import type { Evidence, Run } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import "../ReportSurface/report-result.css";

export function RunLinks({
  langsmithTraceHref,
  langsmithTracePending,
  playwrightTraceViewerHref,
}: {
  langsmithTraceHref: string | null | false | undefined;
  langsmithTracePending: boolean;
  playwrightTraceViewerHref: string | null;
}) {
  const { t } = useTranslation();
  if (
    !langsmithTraceHref &&
    !langsmithTracePending &&
    !playwrightTraceViewerHref
  )
    return null;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <div className="quick-links">
        {langsmithTraceHref && (
          <a href={langsmithTraceHref} target="_blank" rel="noreferrer">
            {t("ui.report.evidenceDetails")}
          </a>
        )}
        {langsmithTracePending && (
          <span className="pending-link">
            {t("ui.report.confidenceLoading")}
          </span>
        )}
        {playwrightTraceViewerHref && (
          <a href={playwrightTraceViewerHref} target="_blank" rel="noreferrer">
            {t("ui.report.evidenceDetails")}
          </a>
        )}
      </div>
    </section>
  );
}

export function AgentVerdict({ run }: { run: Run }) {
  const { t } = useTranslation();
  if (typeof run.agent_result !== "number") return null;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.confidence")}>
          {t("wf.detail.agentReport")}
        </HelpLabel>
      </h2>
      <p>
        {t("ui.report.confidence")}{" "}
        <span className="decision agent-score">
          {run.agent_result.toFixed(2)}
        </span>
        {run.agent_summary && <> {run.agent_summary}</>}
      </p>
    </section>
  );
}

export function ContainerSnapshot({
  snapshot,
}: {
  snapshot: Evidence["manager"]["current"];
}) {
  const { t } = useTranslation();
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
        {t("ui.report.started")}: {snapshot.started_at}
        {snapshot.finished_at
          ? `\n${t("ui.report.finished")}: ${snapshot.finished_at}`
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
        {langsmith.endpoint ? `\nendpoint: ${langsmith.endpoint}` : ""}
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
