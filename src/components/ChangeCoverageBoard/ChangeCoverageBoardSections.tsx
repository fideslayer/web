import { useTranslation } from "../../i18n";
import {
  coverageCounts,
  type ChangeCoverageRow,
  type CoverageState,
} from "./changeCoverage";

const coverageStates: CoverageState[] = [
  "needs_run",
  "running",
  "ready_for_decision",
  "blocked",
  "stale",
  "accepted",
];

export function ReleaseCoverageSummary({
  rows,
}: {
  rows: ChangeCoverageRow[];
}) {
  const counts = coverageCounts(rows);

  return (
    <div className="coverage-summary">
      {coverageStates.map((state) => (
        <span key={state}>
          <CoverageStateLabel state={state} />: <strong>{counts[state]}</strong>
        </span>
      ))}
    </div>
  );
}

export function ChangeCoverageListItem({
  row,
  onOpenRun,
  onStartRun,
}: {
  row: ChangeCoverageRow;
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <li className={`coverage-row ${row.state}`}>
      <div className="coverage-row-main">
        <span className={`coverage-state ${row.state}`}>
          <CoverageStateLabel state={row.state} />
        </span>
        <strong>{row.flow.name}</strong>
        <p>{t(row.reason.key, row.reason.variables)}</p>
      </div>
      <dl className="coverage-detail">
        <dt>{t("ui.coverage.environment")}</dt>
        <dd>{row.flow.site_url || t("ui.coverage.missing")}</dd>
        <dt>{t("ui.coverage.goal")}</dt>
        <dd>{row.flow.goal || t("ui.coverage.missing")}</dd>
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

function CoverageActionButton({
  row,
  onOpenRun,
  onStartRun,
}: {
  row: ChangeCoverageRow;
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => void;
}) {
  const { t } = useTranslation();

  if (row.action === "start" || row.action === "retry") {
    return (
      <button
        className={row.action === "retry" ? "secondary" : undefined}
        onClick={() => {
          onStartRun(row.flow.id);
        }}
      >
        {t(row.action === "start" ? "ui.coverage.start" : "ui.coverage.retry")}
      </button>
    );
  }

  if (row.latestRun && row.action === "open_result") {
    return (
      <button
        className="secondary"
        onClick={() => {
          onOpenRun(row.latestRun!.id);
        }}
      >
        {t("ui.coverage.open")}
      </button>
    );
  }

  return null;
}

function CoverageStateLabel({ state }: { state: CoverageState }) {
  const { t } = useTranslation();
  const labels = {
    needs_run: t("ui.coverage.state.needsRun"),
    running: t("ui.coverage.state.running"),
    ready_for_decision: t("ui.coverage.state.ready"),
    blocked: t("ui.coverage.state.blocked"),
    stale: t("ui.coverage.state.stale"),
    accepted: t("ui.coverage.state.accepted"),
  } as const;

  return <>{labels[state]}</>;
}
