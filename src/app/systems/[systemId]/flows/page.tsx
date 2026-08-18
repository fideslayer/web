import { Link, useParams } from "react-router-dom";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { APP_PATHS } from "../../../paths";
import { useFlowsQuery } from "../../../queries/flowsAndRuns";
import { useTranslation } from "../../../../i18n";

export function SystemFlowsPage() {
  const { t } = useTranslation();
  const systemId = decodeURIComponent(useParams().systemId ?? "");
  const { selectedWorkspaceId } = useWorkspaceContext();
  const flowsQuery = useFlowsQuery();
  const flows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === systemId,
  );

  return (
    <section className="system-home" aria-labelledby="system-flows-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.systemsOverview.system")}</p>
        <h2 id="system-flows-title">{t("ui.systemsOverview.flows")}</h2>
        {selectedWorkspaceId ? (
          <Link
            className="onboarding-choice-action onboarding-choice-action-primary"
            to={APP_PATHS.newSystemFlow(selectedWorkspaceId, systemId)}
          >
            {t("ui.flow.new")}
          </Link>
        ) : null}
      </div>
      {flowsQuery.isLoading ? (
        <p className="muted">{t("ui.flow.loading")}</p>
      ) : null}
      {flows.map((flow) => (
        <article className="settings-card settings-link-card" key={flow.id}>
          <div>
            <h3>{flow.name}</h3>
            <p className="muted">{flow.skill}</p>
          </div>
          <Link className="use-in-run-link" to={APP_PATHS.flow(flow.id)}>
            {t("ui.flow.open")}
          </Link>
        </article>
      ))}
    </section>
  );
}
