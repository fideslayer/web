import { useTranslation } from "../../i18n";
import "../../components/SettingsPage/settings-page.part-3.css";
import { SystemAccessReadinessCard } from "../systems/[systemId]/SystemAccessReadinessCard";
import { SystemEnvironmentReadinessCard } from "../systems/[systemId]/SystemEnvironmentReadinessCard";
import { SystemFlowReadinessCard } from "../systems/[systemId]/SystemFlowReadinessCard";
import { SystemNextStepCard } from "../systems/[systemId]/SystemNextStepCard";
import { SystemReportReadinessCard } from "../systems/[systemId]/SystemReportReadinessCard";
import { SystemRunReadinessCard } from "../systems/[systemId]/SystemRunReadinessCard";
import { SystemRunHistoryCard } from "../systems/[systemId]/SystemRunHistoryCard";
import { systemDashboardPaths } from "../systems/[systemId]/system-dashboard-paths";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";

export function DynamicSystemCards({
  systemId,
  workspaceId,
}: {
  systemId: string;
  workspaceId: string;
}) {
  const { t } = useTranslation();
  const paths = systemDashboardPaths({
    systemId,
    workspaceId,
    workspaceName: undefined,
  });
  return (
    <DynamicDashboardGrid
      nextStep={
        <SystemNextStepCard
          systemId={systemId}
          environmentsPath={paths.environmentsPath}
          flowsPath={paths.flowsPath}
          reportsPath={paths.reportsPath}
          runHistoryPath={paths.runHistoryPath}
          runsPath={paths.runsPath}
        />
      }
      environment={
        <SystemEnvironmentReadinessCard
          systemId={systemId}
          environmentsPath={paths.environmentsPath}
        />
      }
      access={
        <SystemAccessReadinessCard
          systemId={systemId}
          settingsPath={paths.settingsPath}
        />
      }
      flow={
        <SystemFlowReadinessCard
          systemId={systemId}
          flowPath={paths.flowPath}
          flowsPath={paths.flowsPath}
          heading={t("ui.systemsOverview.flows")}
        />
      }
      report={
        <SystemReportReadinessCard
          systemId={systemId}
          workspaceId={workspaceId}
          workspaceName={undefined}
        />
      }
      run={
        <SystemRunReadinessCard
          systemId={systemId}
          runHistoryPath={paths.runHistoryPath}
          runPath={paths.runPath}
          runsPath={paths.runsPath}
        />
      }
      history={
        <SystemRunHistoryCard
          systemId={systemId}
          workspaceId={workspaceId}
          workspaceName={undefined}
        />
      }
    />
  );
}
