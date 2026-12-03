import Link from "next/link"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import type { Flow, Run } from "../../api";
import { useTranslation } from "../../i18n";
import { runStatusKeys } from "../../runStatus";

export function RunList({
  flows,
  runs,
  showArchived,
  selected,
  onSelect,
  onShowArchivedChange,
  onStart,
}: {
  flows: Flow[];
  runs: Run[];
  showArchived: boolean;
  selected: string | null;
  onSelect: (id: string) => void;
  onShowArchivedChange: (showArchived: boolean) => void;
  onStart: (flowId: string) => void;
}) {
  const { locale, t } = useTranslation();
  const flowName = (id: string) =>
    flows.find((f) => f.id === id)?.name ?? id.slice(0, 8);
  const archivedCount = runs.filter((run) => run.archived_at).length;
  const visibleRuns = showArchived
    ? runs
    : runs.filter((run) => !run.archived_at);
  return (
    <div className="runs">
      <div className="section-heading">
        <h2>{t("ui.runs.title")}</h2>
        {archivedCount > 0 && (
          <label className="archive-toggle">
            <input
              checked={showArchived}
              type="checkbox"
              onChange={(event) => onShowArchivedChange(event.target.checked)}
            />
            {t("ui.runs.showArchived", { count: String(archivedCount) })}
          </label>
        )}
      </div>
      {visibleRuns.length === 0 && (
        <p className="muted">
          {runs.length === 0 ? t("ui.runs.none") : t("ui.runs.noActive")}
        </p>
      )}
      {visibleRuns.map((run) => (
        <Link
          key={run.id}
          href={runPath(run.id)}
          className={`run-item ${selected === run.id ? "active" : ""} ${run.archived_at ? "archived" : ""}`}
          onClick={(event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              event.button !== 0
            )
              return;
            event.preventDefault();
            onSelect(run.id);
          }}
        >
          <span className={`status ${run.status}`}>
            {t(runStatusKeys[run.status])}
          </span>
          <span className="run-name">{flowName(run.flow_id)}</span>
          {typeof run.agent_result === "number" && (
            <span className="decision agent-score">
              {t("ui.runs.agent", {
                score: run.agent_result.toLocaleString(locale, {
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                }),
              })}
            </span>
          )}
          {run.review_decision && (
            <span className={`decision ${run.review_decision}`}>
              {run.review_decision}
            </span>
          )}
          {run.archived_at && (
            <span className="archive-badge">{t("ui.runs.archived")}</span>
          )}
        </Link>
      ))}
      {flows.length > 0 && (
        <div className="rerun">
          <h2>{t("ui.runs.flows")}</h2>
          {flows.map((f) => (
            <button
              key={f.id}
              className="run-item"
              onClick={() => onStart(f.id)}
            >
              ▶ {f.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function runPath(runId: string) {
  return `/runs/${encodeURIComponent(runId)}`;
}
