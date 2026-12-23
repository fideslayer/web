import { Menu } from "@mantine/core"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { MoreHorizontal, Settings } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "../../i18n";
import { type SystemSetupAction } from "./setup-action/systemSetupAction";
import type {
  OverviewCountSource,
  SystemOverviewCard as SystemOverviewCardData,
} from "./systemOverviewTypes";

const noUnknownCounts: ReadonlySet<OverviewCountSource> = new Set();

interface SystemOverviewCardProps {
  card: SystemOverviewCardData;
  manageLabel: string;
  onSelectSystem: (systemId: string) => void;
  setupAction: SystemSetupAction;
  setupPath: string;
  systemPath: string;
  systemSettingsPath: string;
  unknownCounts?: ReadonlySet<OverviewCountSource>;
}

export function SystemOverviewCard({
  card,
  manageLabel,
  onSelectSystem,
  setupAction,
  setupPath,
  systemPath,
  systemSettingsPath,
  unknownCounts = noUnknownCounts,
}: SystemOverviewCardProps) {
  const { t } = useTranslation();
  const needsSetup = setupAction !== null && setupAction !== "run";
  const needsFirstRun = setupAction === "run";

  return (
    <article className="system-card-link system-overview-card">
      <div className="system-overview-card-heading">
        <span className="eyebrow">{t("ui.systemsOverview.system")}</span>
        <span className={`status ${needsSetup ? "stopped" : "done"}`}>
          {needsSetup
            ? t("ui.systemsOverview.setupNeeded")
            : needsFirstRun
              ? t("ui.systemsOverview.readyToRun")
              : t("ui.systemsOverview.active")}
        </span>
      </div>
      <strong>{card.name}</strong>
      <dl className="system-overview-metrics">
        <div>
          <dt>{t("ui.systemsOverview.environments")}</dt>
          <dd>
            {unknownCounts.has("environments") ? "—" : card.environmentCount}
          </dd>
        </div>
        <div>
          <dt>{t("ui.systemsOverview.flows")}</dt>
          <dd>{unknownCounts.has("flows") ? "—" : card.flowCount}</dd>
        </div>
        <div>
          <dt>{t("ui.system.reportsTitle")}</dt>
          <dd>{unknownCounts.has("reports") ? "—" : card.reportCount}</dd>
        </div>
        <div>
          <dt>{t("ui.systemsOverview.runs")}</dt>
          <dd>{unknownCounts.has("runs") ? "—" : card.runCount}</dd>
        </div>
      </dl>
      <div className="system-overview-card-actions">
        <Link
          className="new-flow-link"
          href={setupAction ? setupPath : systemPath}
          onClick={() => onSelectSystem(card.id)}
        >
          {setupAction === "environment"
            ? t("ui.systemsOverview.addEnvironment")
            : setupAction === "flow"
              ? t("ui.systemsOverview.createFlow")
              : setupAction === "report"
                ? t("app.layout.createReport")
                : setupAction === "run"
                  ? t("ui.systemsOverview.startFirstRun")
                  : t("ui.systemsOverview.openDashboard")}
        </Link>
        <Menu position="bottom-end" shadow="md">
          <Menu.Target>
            <button
              aria-label={manageLabel}
              className="settings-link"
              type="button"
            >
              <MoreHorizontal aria-hidden size={16} />
            </button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item
              component={Link}
              leftSection={<Settings aria-hidden size={16} />}
              href={systemSettingsPath}
            >
              {manageLabel}
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
    </article>
  );
}
