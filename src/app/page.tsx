import { userFacingAgentEnabled } from "../agent/agentRuntime";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { HomeCallout } from "../components/HomeCallout/HomeCallout";
import { SystemOverviewDashboard } from "../components/SystemOverviewDashboard";
import { APP_PATHS } from "./paths";
import { systemCardsForEnvironments } from "./home/home-system-cards";
import {
  HomeDashboardResourceState,
  HomeSectionStatus,
  homeDashboardResourceState,
} from "./home/HomeResourceState";
import {
  unknownHomeSections,
  type HomeQueryState,
} from "./home/home-resource-state";
import { HomeSelectedSystemRecovery } from "./home/selected-system/HomeSelectedSystemRecovery";
import { HomeSelectedSystemView } from "./home/selected-system/HomeSelectedSystemView";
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
import type { OverviewCountSource } from "../components/SystemOverviewDashboard/systemOverviewTypes";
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
  const flows = flowsQuery.data ?? [];
  const runs = runsQuery.data ?? [];
  // Only systems blocks the page; each other query shows its own section state.
  const sectionQueries: Array<[OverviewCountSource, HomeQueryState]> = [
    ["environments", systemsQuery.environmentsQuery],
    ["flows", flowsQuery],
    ["reports", reportsQuery],
    ["runs", runsQuery],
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

  if (homeDashboardResourceState([systemsQuery]) !== "ready")
    return (
      <HomeDashboardResourceState
        queries={[systemsQuery]}
        showSystemsIntro={
          systemsQuery.isSuccess && systemsQuery.systems.length === 0
        }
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
        <HomeSectionStatus sections={sectionQueries} />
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
          unknownCounts={unknownHomeSections(sectionQueries)}
        />
      </>
    );
  }

  return (
    <HomeSelectedSystemView
      board={{
        flows: systemFlows,
        runs: systemRuns,
        onOpenRun: (runId) => router.push(APP_PATHS.run(runId)),
        onStartRun: async (flowId) => {
          const run = await startRunMutation.mutateAsync({ flowId });
          router.push(APP_PATHS.run(run.id));
        },
      }}
      flowsQuery={flowsQuery}
      runsQuery={runsQuery}
      systemName={activeSystem?.name}
    />
  );
}
