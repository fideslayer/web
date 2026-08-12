import { literal } from "../../type-assertions";
import type { Flow, Run } from "../../api";
import { useTranslation } from "../../i18n";
import {
  coverageCounts,
  deriveCoverageRows,
  type ChangeCoverageRow,
  type CoverageState,
} from "./changeCoverage";
import "./change-coverage.css";

export function ChangeCoverageBoard({
  flows,
  runs,
  onOpenRun,
  onStartRun,
}: {
  flows: Flow[];
  runs: Run[];
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => void;
}) {
  const { t } = useTranslation();
  const rows = deriveCoverageRows(flows, runs);
  if (rows.length === 0) {
    return (
      <section className="coverage-empty">
        <h2>{t("ui.coverage.emptyTitle")}</h2>
        <p>{t("ui.coverage.emptyDescription")}</p>
      </section>
    );
  }

  return (
    <section className="coverage-board">
      <div className="coverage-heading">
        <p className="eyebrow">{t("ui.coverage.eyebrow")}</p>
        <h2>{t("ui.coverage.title")}</h2>
      </div>
      <ReleaseCoverageSummary rows={rows} />
      <ul className="coverage-list">
        {rows.map((row) => (
          <ChangeCoverageRow
            key={row.flow.id}
            onOpenRun={onOpenRun}
            onStartRun={onStartRun}
            row={row}
          />
        ))}
      </ul>
    </section>
  );
}

function ReleaseCoverageSummary({ rows }: { rows: ChangeCoverageRow[] }) {
  const { t } = useTranslation();
  const counts = coverageCounts(rows);
  const states: CoverageState[] = [
    "needs_run",
    "running",
    "ready_for_decision",
    "blocked",
    "stale",
    "accepted",
  ];
  const labels = literal({
    needs_run: t("ui.coverage.state.needsRun"),
    running: t("ui.coverage.state.running"),
    ready_for_decision: t("ui.coverage.state.ready"),
    blocked: t("ui.coverage.state.blocked"),
    stale: t("ui.coverage.state.stale"),
    accepted: t("ui.coverage.state.accepted"),
  });
  return (
    <div className="coverage-summary">
      {states.map((state) => (
        <span key={state}>
          {labels[state]}: <strong>{counts[state]}</strong>
        </span>
      ))}
    </div>
  );
}

function ChangeCoverageRow({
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
          {
            literal({
              needs_run: t("ui.coverage.state.needsRun"),
              running: t("ui.coverage.state.running"),
              ready_for_decision: t("ui.coverage.state.ready"),
              blocked: t("ui.coverage.state.blocked"),
              stale: t("ui.coverage.state.stale"),
              accepted: t("ui.coverage.state.accepted"),
            })[row.state]
          }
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
  if (row.action === "start")
    return (
      <button
        onClick={() => {
          onStartRun(row.flow.id);
        }}
      >
        {t("ui.coverage.start")}
      </button>
    );
  if (row.action === "retry")
    return (
      <button
        className="secondary"
        onClick={() => {
          onStartRun(row.flow.id);
        }}
      >
        {t("ui.coverage.retry")}
      </button>
    );
  if (row.latestRun && row.action === "open_result") {
    const runId = row.latestRun.id;
    return (
      <button
        className="secondary"
        onClick={() => {
          onOpenRun(runId);
        }}
      >
        {t("ui.coverage.open")}
      </button>
    );
  }
  return null;
}
