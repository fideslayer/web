import { Link } from "react-router-dom";
import { useTranslation } from "../../i18n";
import type { SystemOverviewCard as SystemOverviewCardData } from "./systemOverviewTypes";

interface SystemOverviewCardProps {
  card: SystemOverviewCardData;
  manageLabel: string;
  onSelectSystem: (systemId: string) => void;
  systemEnvironmentsPath: string;
  systemPath: string;
}

export function SystemOverviewCard({
  card,
  manageLabel,
  onSelectSystem,
  systemEnvironmentsPath,
  systemPath,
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
        <Link className="settings-link" to={systemEnvironmentsPath}>
          {manageLabel}
        </Link>
      </div>
    </article>
  );
}
