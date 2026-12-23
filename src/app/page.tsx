import { userFacingAgentEnabled } from "../agent/agentRuntime";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChangeCoverageBoard } from "../components/ChangeCoverageBoard";
import { HomeCallout } from "../components/HomeCallout/HomeCallout";
import { SystemOverviewDashboard } from "../components/SystemOverviewDashboard";
import { useAuthSession } from "../auth/session/auth-session";
import { APP_PATHS } from "./paths";
import { systemCardsForEnvironments } from "./home/home-system-cards";
import {
  HomeDashboardResourceState,
  homeDashboardResourceState,
} from "./home/HomeResourceState";
import { HomeSelectedSystemRecovery } from "./home/HomeSelectedSystemRecovery";
import {
  useFlowsQuery,
  useReportsQuery,
  useRunsQuery,
  useStartRunMutation,
} from "./queries/flowsAndRuns";
import { useSystemsQuery } from "./queries/systems";
import { useAppDispatch, useAppSelector } from "./hooks";
import {
  selectSystem,
  systemSelectionCleared,
} from "../features/system-navigation/system-navigation-slice";
import { useTranslation } from "../i18n";
import "./onboarding/onboarding.css";

export function HomePage() {
  const { t } = useTranslation();
  const { systemId } = useParams<Record<string, string>>() ?? {};
  const router = useRouter();
  const flowsQuery = useFlowsQuery();
  const reportsQuery = useReportsQuery();
  const runsQuery = useRunsQuery();
  const startRunMutation = useStartRunMutation();
  const dispatch = useAppDispatch();
  const selectedSystemId = useAppSelector(
    (state) => state.systemNavigation.selectedSystemId,
  );
  const systemsQuery = useSystemsQuery();
  const authSession = useAuthSession();
  const flows = flowsQuery.data ?? [];
  const runs = runsQuery.data ?? [];
  const homeQueries = [
    systemsQuery,
    systemsQuery.environmentsQuery,
    flowsQuery,
    reportsQuery,
    runsQuery,
  ];

  const activeSystemId = systemId ?? selectedSystemId;
  const activeSystem = systemsQuery.systems.find(
    (system) => system.id === activeSystemId,
  );
  const systemCards = systemCardsForEnvironments(
    systemsQuery.systems,
    systemsQuery.environments,
    flows,
    reportsQuery.data ?? [],
    runs,
  );
  const systemFlows = activeSystemId
    ? flows.filter((flow) => flow.system_id === activeSystemId)
    : [];
  const systemFlowIds = new Set(systemFlows.map((flow) => flow.id));
  const systemRuns = runs.filter((run) => systemFlowIds.has(run.flow_id));

  if (homeDashboardResourceState(homeQueries) !== "ready")
    return (
      <HomeDashboardResourceState
        queries={homeQueries}
        showSystemsIntro={
          systemsQuery.isSuccess && systemsQuery.systems.length === 0
        }
        onSignIn={() => {
          void authSession.login({
            appState: { returnTo: globalThis.location.pathname },
          });
        }}
      />
    );

  if (activeSystemId && !activeSystem)
    return (
      <HomeSelectedSystemRecovery
        onReturnToSystems={() => {
          dispatch(systemSelectionCleared());
          void router.push(APP_PATHS.home);
        }}
      />
    );

  if (!activeSystemId) {
    return (
      <>
        {systemCards.length === 0 ? (
          <HomeCallout
            eyebrow={t("onboarding.eyebrow")}
            title={t("onboarding.title")}
            description={t(
              userFacingAgentEnabled
                ? "onboarding.description"
                : "onboarding.descriptionManual",
            )}
            action={
              <Link
                className="onboarding-choice-action onboarding-choice-action-primary"
                href={APP_PATHS.onboarding}
              >
                {t("app.layout.getStarted")}
              </Link>
            }
          />
        ) : null}
        <SystemOverviewDashboard
          cards={systemCards}
          onSelectSystem={(systemId) => dispatch(selectSystem(systemId))}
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
        onOpenRun={(runId) => router.push(APP_PATHS.run(runId))}
        onStartRun={async (flowId) => {
          const run = await startRunMutation.mutateAsync({ flowId });
          router.push(APP_PATHS.run(run.id));
        }}
      />
    </section>
  );
}
