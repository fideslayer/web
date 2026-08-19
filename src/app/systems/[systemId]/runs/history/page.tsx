import { Link, useParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { useTranslation } from "../../../../../i18n";
import { runStatusLabel } from "../../../../../runStatus";
import { APP_PATHS } from "../../../../paths";
import { useFlowsQuery, useRunsQuery } from "../../../../queries/flowsAndRuns";
import {
  filterSystemRuns,
  isRunStatus,
  RUN_STATUSES,
  type SystemRunHistoryFilters,
} from "./runHistory";

export function SystemRunHistoryPage() {
  const { systemId = "", workspaceName } = useParams();
  const decodedSystemId = decodeURIComponent(systemId);
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const [filters, setFilters] = useState<SystemRunHistoryFilters>({
    flowId: "all",
    query: "",
    sort: "newest",
    status: "all",
  });
  const flows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === decodedSystemId,
  );
  const flowIds = new Set(flows.map((flow) => flow.id));
  const runs = useMemo(
    () =>
      filterSystemRuns(
        (runsQuery.data ?? []).filter((run) => flowIds.has(run.flow_id)),
        filters,
      ),
    [filters, runsQuery.data],
  );
  const runsPath = workspaceName
    ? APP_PATHS.workspaceSystemRuns(workspaceName, decodedSystemId)
    : APP_PATHS.systemRuns(decodedSystemId);

  return (
    <section className="system-home" aria-labelledby="system-run-history-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.runsEyebrow")}</p>
        <h2 id="system-run-history-title">{t("ui.system.runHistory")}</h2>
        <p className="muted">{t("ui.system.runHistoryDescription")}</p>
        <Link className="settings-link" to={runsPath}>
          {t("ui.system.backToRuns")}
        </Link>
      </div>

      <form
        className="settings-card"
        onSubmit={(event) => event.preventDefault()}
      >
        <label>
          {t("ui.system.filterRuns")}
          <input
            value={filters.query}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                query: event.target.value,
              }))
            }
          />
        </label>
        <label>
          {t("ui.system.filterFlow")}
          <select
            value={filters.flowId}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                flowId: event.target.value,
              }))
            }
          >
            <option value="all">{t("ui.system.allFlows")}</option>
            {flows.map((flow) => (
              <option key={flow.id} value={flow.id}>
                {flow.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("ui.system.filterStatus")}
          <select
            value={filters.status}
            onChange={(event) => {
              const status = event.target.value;
              if (status === "all" || isRunStatus(status))
                setFilters((current) => ({ ...current, status }));
            }}
          >
            <option value="all">{t("ui.system.allStatuses")}</option>
            {RUN_STATUSES.map((status) => (
              <option key={status} value={status}>
                {runStatusLabel[status]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("ui.system.sortRuns")}
          <select
            value={filters.sort}
            onChange={(event) => {
              const sort = event.target.value;
              if (sort === "newest" || sort === "oldest")
                setFilters((current) => ({ ...current, sort }));
            }}
          >
            <option value="newest">{t("ui.system.newestFirst")}</option>
            <option value="oldest">{t("ui.system.oldestFirst")}</option>
          </select>
        </label>
      </form>

      {runs.map((run) => (
        <article className="settings-card settings-link-card" key={run.id}>
          <div>
            <h3>
              {flows.find((flow) => flow.id === run.flow_id)?.name ??
                run.flow_id}
            </h3>
            <p className="muted">{new Date(run.created_at).toLocaleString()}</p>
          </div>
          <Link
            className="use-in-run-link"
            to={APP_PATHS.systemRun(decodedSystemId, run.id)}
          >
            {runStatusLabel[run.status]}
          </Link>
        </article>
      ))}
      {!runsQuery.isLoading && runs.length === 0 ? (
        <p className="muted">{t("ui.system.noRuns")}</p>
      ) : null}
    </section>
  );
}
