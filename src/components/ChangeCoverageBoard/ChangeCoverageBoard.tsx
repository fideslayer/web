import type { Flow, Run } from "../../api";
import { useTranslation } from "../../i18n";
import { deriveCoverageRows, type ChangeCoverageRow } from "./changeCoverage";
import { ChangeCoverageRowItem } from "./ChangeCoverageRowItem";
import "./change-coverage.css";
import { ReleaseCoverageSummary } from "./ReleaseCoverageSummary";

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
      <section className="change-coverage-empty">
        <h2>{t("ui.coverage.emptyTitle")}</h2>
        <p>{t("ui.coverage.emptyDescription")}</p>
      </section>
    );
  }

  return (
    <section className="change-coverage-board">
      <div className="change-coverage-heading">
        <p className="eyebrow">{t("ui.coverage.eyebrow")}</p>
        <h2>{t("ui.coverage.title")}</h2>
      </div>
      <ReleaseCoverageSummary rows={rows} />
      <ul className="change-coverage-list">
        {rows.map((row) => (
          <ChangeCoverageRowItem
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
