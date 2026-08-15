import { Link, useNavigate, useParams } from "react-router-dom";
import { ChangeCoverageBoard } from "../components/ChangeCoverageBoard";
import type { Flow } from "../api";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemRecord } from "../systems";
import { SystemOverviewDashboard } from "../components/SystemOverviewDashboard";
import type { SystemOverviewCard } from "../components/SystemOverviewDashboard";
import { APP_PATHS } from "./paths";
import {
  useFlowsQuery,
  useRunsQuery,
  useStartRunMutation,
} from "./queries/flowsAndRuns";
import { useSystemsQuery } from "./queries/systems";
import { useAppState } from "./state";
import { useTranslation } from "../i18n";
import "./onboarding.css";

export function HomePage() {
  const { t } = useTranslation();
  const { systemId, workspaceName } = useParams();
  const navigate = useNavigate();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const startRunMutation = useStartRunMutation();
  const { selectedSystemId, setSelectedSystemId } = useAppState();
  const systemsQuery = useSystemsQuery();
  const flows = flowsQuery.data ?? [];
  const runs = runsQuery.data ?? [];

  const activeSystemId = systemId ?? selectedSystemId;
  const activeSystem = systemsQuery.systems.find(
    (system) => system.id === activeSystemId,
  );
  const systemCards = systemCardsForEnvironments(
    systemsQuery.systems,
    systemsQuery.environments,
    flows,
  );
  const systemFlows = activeSystemId
    ? flows.filter((flow) => flow.system_id === activeSystemId)
    : [];
  const systemFlowIds = new Set(systemFlows.map((flow) => flow.id));
  const systemRuns = runs.filter((run) => systemFlowIds.has(run.flow_id));

  if (!activeSystemId) {
    return (
      <>
        {systemCards.length === 0 ? (
          <div className="onboarding-home-callout">
            <div>
              <p className="eyebrow">{t("onboarding.eyebrow")}</p>
              <h2>{t("onboarding.title")}</h2>
              <p>{t("onboarding.description")}</p>
            </div>
            <Link
              className="onboarding-choice-action onboarding-choice-action-primary"
              to={APP_PATHS.onboarding}
            >
              {t("app.layout.getStarted")}
            </Link>
          </div>
        ) : null}
        <SystemOverviewDashboard
          cards={systemCards}
          systemPath={APP_PATHS.system}
          newSystemPath={
            workspaceName ? APP_PATHS.newSystem(workspaceName) : APP_PATHS.home
          }
          onSelectSystem={setSelectedSystemId}
        />
      </>
    );
  }

  return (
    <section className="system-home" aria-labelledby="system-home-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.home.selectedSystem")}</p>
        <h2 id="system-home-title">
          {activeSystem?.name ?? t("ui.home.selectedSystem")}
        </h2>
        <p className="muted">{t("ui.home.selectedSystemDescription")}</p>
      </div>
      <ChangeCoverageBoard
        flows={systemFlows}
        runs={systemRuns}
        onOpenRun={(runId) => navigate(APP_PATHS.run(runId))}
        onStartRun={(flowId) => {
          void startRunMutation
            .mutateAsync({ flowId })
            .then((run) => navigate(APP_PATHS.run(run.id)));
        }}
      />
    </section>
  );
}

function systemCardsForEnvironments(
  systems: SystemRecord[],
  environments: EnvironmentPromptDraft[],
  flows: Flow[],
) {
  const counts = new Map<string, SystemOverviewCard>();
  for (const system of systems) {
    counts.set(system.id, {
      environmentCount: 0,
      flowCount: 0,
      id: system.id,
      name: system.name,
    });
  }
  for (const environment of environments) {
    const systemId = environment.systemId?.trim();
    if (!systemId) continue;
    const current = counts.get(systemId);
    if (current) current.environmentCount += 1;
  }
  for (const flow of flows) {
    const systemId = flow.system_id?.trim();
    if (!systemId) continue;
    const current = counts.get(systemId);
    if (current) current.flowCount += 1;
  }
  return [...counts.values()].sort((a, b) => a.name.localeCompare(b.name));
}
