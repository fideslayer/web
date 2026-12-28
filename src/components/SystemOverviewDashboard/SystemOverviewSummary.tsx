import { useTranslation } from "../../i18n";
import { systemSetupAction } from "./setup-action/systemSetupAction";
import type { SystemOverviewCard } from "./systemOverviewTypes";

interface SystemOverviewSummaryProps {
  cards: SystemOverviewCard[];
}

export function SystemOverviewSummary({ cards }: SystemOverviewSummaryProps) {
  const { t } = useTranslation();
  const totalEnvironmentCount = cards.reduce(
    (total, card) => total + card.environmentCount,
    0,
  );
  const totalFlowCount = cards.reduce(
    (total, card) => total + card.flowCount,
    0,
  );
  const totalReportCount = cards.reduce(
    (total, card) => total + card.reportCount,
    0,
  );
  const totalRunCount = cards.reduce((total, card) => total + card.runCount, 0);
  const setupNeededCount = cards.filter((card) => {
    const action = systemSetupAction(card);
    return action !== null && action !== "run";
  }).length;
  const firstRunNeededCount = cards.filter(
    (card) => systemSetupAction(card) === "run",
  ).length;

  return (
    <div
      className="systems-overview-stats"
      aria-label={t("ui.systemsOverview.summary")}
    >
      <SystemOverviewMetric
        description={t("ui.systemsOverview.productBoundaries")}
        label={t("ui.systemsOverview.systems")}
        value={cards.length}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.runnableTargets")}
        label={t("ui.systemsOverview.environments")}
        value={totalEnvironmentCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.scopedChecks")}
        label={t("ui.systemsOverview.flows")}
        value={totalFlowCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.reportContracts")}
        label={t("ui.system.reportsTitle")}
        value={totalReportCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.validationHistory")}
        label={t("ui.systemsOverview.runs")}
        value={totalRunCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.missingSetup")}
        label={t("ui.systemsOverview.needsSetup")}
        value={setupNeededCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.firstRunDescription")}
        label={t("ui.systemsOverview.firstRunNeeded")}
        value={firstRunNeededCount}
      />
    </div>
  );
}

function SystemOverviewMetric({
  description,
  label,
  value,
}: {
  description: string;
  label: string;
  value: number;
}) {
  return (
    <article>
      <span className="summary-label">{label}</span>
      <strong>{value}</strong>
      <span className="muted">{description}</span>
    </article>
  );
}
