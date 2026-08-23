import { Link } from "react-router-dom";

import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import type { ChangeCoverageRow } from "./changeCoverage";

type Props = {
  row: ChangeCoverageRow;
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => void;
};

export function ChangeCoverageRowItem({ row, onOpenRun, onStartRun }: Props) {
  const { t } = useTranslation();
  return (
    <li className={`change-coverage-row ${row.state}`}>
      <div className="change-coverage-row-main">
        <span className={`change-coverage-state ${row.state}`}>
          {coverageStateLabel(row.state, t)}
        </span>
        <strong>
          <Link to={APP_PATHS.flow(row.flow.id)}>{row.flow.name}</Link>
        </strong>
        <p>{t(row.reason.key, row.reason.variables)}</p>
      </div>
      <dl className="change-coverage-detail">
        <dt>{t("ui.flow.skill")}</dt>
        <dd>{row.flow.skill || t("ui.coverage.missing")}</dd>
        <dt>{t("ui.coverage.latestRun")}</dt>
        <dd>{row.latestRun?.id ?? t("ui.coverage.none")}</dd>
      </dl>
      <CoverageActionButton
        row={row}
        onOpenRun={onOpenRun}
        onStartRun={onStartRun}
      />
    </li>
  );
}

function coverageStateLabel(
  state: ChangeCoverageRow["state"],
  t: ReturnType<typeof useTranslation>["t"],
) {
  return {
    needs_run: t("ui.coverage.state.needsRun"),
    running: t("ui.coverage.state.running"),
    ready_for_decision: t("ui.coverage.state.ready"),
    blocked: t("ui.coverage.state.blocked"),
    stale: t("ui.coverage.state.stale"),
    accepted: t("ui.coverage.state.accepted"),
  }[state];
}

function CoverageActionButton({ row, onOpenRun, onStartRun }: Props) {
  const { t } = useTranslation();
  if (row.action === "start" || row.action === "retry") {
    return (
      <button
        className={row.action === "retry" ? "secondary" : undefined}
        onClick={() => onStartRun(row.flow.id)}
      >
        {t(row.action === "retry" ? "ui.coverage.retry" : "ui.coverage.start")}
      </button>
    );
  }
  if (row.latestRun && row.action === "open_result") {
    return (
      <button
        className="secondary"
        onClick={() => onOpenRun(row.latestRun!.id)}
      >
        {t("ui.coverage.open")}
      </button>
    );
  }
  return null;
}
