import Link from "next/link";
import { APP_PATHS } from "../../../../../../paths";
import { useTranslation } from "../../../../../../../i18n";
import {
  type RunVerdictState,
  verdictTone,
} from "../../verdict/run-verdict-state";
import { REPORT_SUBPAGES, withSearch } from "../flows/report-links";
import { useRunReportText } from "../i18n/run-report.translation";
import "./run-report-actions.css";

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
        <a
          className={`run-report-action run-report-action-${tone}`}
          href={prUrl}
        >
          {gateText("ui.enforcementOff.backToPr")}
        </a>
      ) : null}
      <Link
        className="run-report-action"
        href={withSearch(APP_PATHS.systemRunVerdict(systemId, runId), search)}
      >
        {t("ui.runReport.backToVerdict")}
      </Link>
      {REPORT_SUBPAGES.metadata ? (
        <Link
          className="run-report-action"
          href={withSearch(
            APP_PATHS.systemRunMetadata(systemId, runId),
            search,
          )}
        >
          {t("ui.runReport.forNerds")}
        </Link>
      ) : null}
    </nav>
  );
}
