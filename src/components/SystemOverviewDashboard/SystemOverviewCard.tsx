import { Menu } from "@mantine/core";
import { MoreHorizontal, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../i18n";
import type { SystemOverviewCard as SystemOverviewCardData } from "./systemOverviewTypes";

interface SystemOverviewCardProps {
  card: SystemOverviewCardData;
  manageLabel: string;
  onSelectSystem: (systemId: string) => void;
  systemPath: string;
  systemSettingsPath: string;
}

export function SystemOverviewCard({
  card,
  manageLabel,
  onSelectSystem,
  systemPath,
  systemSettingsPath,
}: SystemOverviewCardProps) {
  const { t } = useTranslation();
  const needsSetup = card.environmentCount === 0 || card.flowCount === 0;

  return (
    <article className="system-card-link system-overview-card">
      <div className="system-overview-card-heading">
        <span className="eyebrow">{t("ui.systemsOverview.system")}</span>
        <span className={`status ${needsSetup ? "stopped" : "done"}`}>
          {needsSetup
            ? t("ui.systemsOverview.setupNeeded")
            : t("ui.systemsOverview.active")}
        </span>
      </div>
      <strong>{card.name}</strong>
      <dl className="system-overview-metrics">
        <div>
          <dt>{t("ui.systemsOverview.environments")}</dt>
          <dd>{card.environmentCount}</dd>
        </div>
        <div>
          <dt>{t("ui.systemsOverview.flows")}</dt>
          <dd>{card.flowCount}</dd>
        </div>
      </dl>
      <div className="system-overview-card-actions">
        <Link
          className="new-flow-link"
          to={systemPath}
          onClick={() => onSelectSystem(card.id)}
        >
          {t("ui.systemsOverview.openDashboard")}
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
              to={systemSettingsPath}
            >
              {manageLabel}
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
    </article>
  );
}
