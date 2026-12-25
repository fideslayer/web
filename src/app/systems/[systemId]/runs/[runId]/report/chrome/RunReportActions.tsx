import { APP_PATHS } from "../../../../../../paths";
import { useTranslation } from "../../../../../../../i18n";
import {
  type RunVerdictState,
  verdictTone,
} from "../../verdict/run-verdict-state";
import { REPORT_SUBPAGES, withSearch } from "../flows/report-links";
import { useRunReportText } from "../i18n/run-report.translation";
import { ReportAction } from "./ReportAction";

export type RunReportActionsProps = {
  systemId: string;
  runId: string;
  state: RunVerdictState | null;
  prUrl: string | null;
  /** Query string of the page, kept on each action link. */
  search: string;
};

/**
 * The footer actions: back to the pull request, back to the verdict, and the metadata page.
 * @param props the ids, the verdict state, the pull request link and the query string
 * @returns the run report action bar
 */
export function RunReportActions({
  systemId,
  runId,
  state,
  prUrl,
  search,
}: RunReportActionsProps) {
  const { t: gateText } = useTranslation();
  const t = useRunReportText();
  const tone = verdictTone(state);
  return (
    <nav
      className="run-report-actions"
      aria-label={t("ui.runReport.actionsLabel")}
    >
      {prUrl ? (
        <ReportAction external tone={tone} href={prUrl}>
          {gateText("ui.enforcementOff.backToPr")}
        </ReportAction>
      ) : null}
      <ReportAction
        href={withSearch(APP_PATHS.systemRunVerdict(systemId, runId), search)}
      >
        {t("ui.runReport.backToVerdict")}
      </ReportAction>
      {REPORT_SUBPAGES.metadata ? (
        <ReportAction
          href={withSearch(
            APP_PATHS.systemRunMetadata(systemId, runId),
            search,
          )}
        >
          {t("ui.runReport.forNerds")}
        </ReportAction>
      ) : null}
    </nav>
  );
}
