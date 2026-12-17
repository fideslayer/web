import { useTranslation } from "../../i18n";
import {
  rerunnableRuns,
  type MissReport as Report,
} from "../../coverage/miss-types";
import {
  useMissText,
  type MissTextKey,
} from "../MissReportForm/miss-form.translation";
import { MissActions, type MissActionsProps } from "./MissActions";
import {
  useMissReportText,
  type MissReportTextKey,
} from "./miss-report.translation";
import "./miss-actions.css";
import "./miss-report.css";

export type MissReportProps = Omit<MissActionsProps, "actions"> & {
  report: Report;
  /** Starts new runs for the pull requests that said Go. */
  onRerun: () => void;
};

/** One late miss: what it was, since when, which runs said Go, why, and how to improve. */
export function MissReport({
  report,
  onApply,
  onWrite,
  onRerun,
}: MissReportProps) {
  const t = useMissReportText();
  const { locale } = useTranslation();
  const kindText = useMissText();
  const rerun = rerunnableRuns(report);
  const since = report.since
    ? new Date(report.since).toLocaleDateString(locale, {
        dateStyle: "long",
        timeZone: "UTC",
      })
    : t("ui.missReport.sinceUnknown");
  return (
    <section aria-labelledby="miss-title" className="miss-page">
      <div className="miss-main">
        <p className="miss-kicker">{t("ui.missReport.kicker")}</p>
        <h1 className="miss-title" id="miss-title">
          {report.description}
        </h1>
        <dl className="miss-facts">
          <div>
            <dt className="miss-kicker">{t("ui.missReport.area")}</dt>
            <dd>
              {kindText(`ui.miss.kind.${report.area_kind}` as MissTextKey)}
            </dd>
          </div>
          <div>
            <dt className="miss-kicker">{t("ui.missReport.since")}</dt>
            <dd>{since}</dd>
          </div>
          <div>
            <dt className="miss-kicker">{t("ui.missReport.cause")}</dt>
            <dd>
              {t(`ui.missReport.cause.${report.cause}` as MissReportTextKey)}
            </dd>
          </div>
        </dl>
        <table aria-label={t("ui.missReport.runsLabel")} className="miss-table">
          <thead>
            <tr>
              <th scope="col">{t("ui.missReport.run")}</th>
              <th scope="col">{t("ui.missReport.pr")}</th>
              <th scope="col">{t("ui.missReport.said")}</th>
            </tr>
          </thead>
          <tbody>
            {report.affected_runs.map((run) => (
              <tr key={run.run_id}>
                <td>{run.run_id}</td>
                <td>
                  {run.pr_number ? `#${run.pr_number}` : "-"}
                  <small>{run.head_sha}</small>
                </td>
                <td>
                  <span className="miss-status">
                    {run.verdict.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="miss-panel">
        <MissActions
          actions={report.actions}
          onApply={onApply}
          onWrite={onWrite}
        />
        <button
          className="miss-primary"
          disabled={rerun.length === 0}
          onClick={onRerun}
          type="button"
        >
          {t("ui.missReport.rerun", { count: rerun.length })}
        </button>
      </div>
    </section>
  );
}
