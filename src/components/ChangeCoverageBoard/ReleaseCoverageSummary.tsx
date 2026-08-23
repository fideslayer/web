import { useTranslation } from "../../i18n";
import {
  coverageCounts,
  type ChangeCoverageRow,
  type CoverageState,
} from "./changeCoverage";

export function ReleaseCoverageSummary({
  rows,
}: {
  rows: ChangeCoverageRow[];
}) {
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
  const labels = {
    needs_run: t("ui.coverage.state.needsRun"),
    running: t("ui.coverage.state.running"),
    ready_for_decision: t("ui.coverage.state.ready"),
    blocked: t("ui.coverage.state.blocked"),
    stale: t("ui.coverage.state.stale"),
    accepted: t("ui.coverage.state.accepted"),
  } as const;

  return (
    <div className="change-coverage-summary">
      {states.map((state) => (
        <span key={state}>
          {labels[state]}: <strong>{counts[state]}</strong>
        </span>
      ))}
    </div>
  );
}
