import { useTranslation } from "../../i18n";
import { systemSetupAction } from "./setup-action/systemSetupAction";
import type {
  OverviewCountSource,
  SystemOverviewCard,
} from "./systemOverviewTypes";

interface SystemOverviewSummaryProps {
  cards: SystemOverviewCard[];
  unknownCounts: ReadonlySet<OverviewCountSource>;
}

const UNKNOWN_VALUE = "—";

export function SystemOverviewSummary({
  cards,
  unknownCounts,
}: SystemOverviewSummaryProps) {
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
  // Setup state is derived from every count, so one unknown count makes it unknown too.
  const setupKnown = unknownCounts.size === 0;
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
        value={
          unknownCounts.has("environments")
            ? UNKNOWN_VALUE
            : totalEnvironmentCount
        }
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.scopedChecks")}
        label={t("ui.systemsOverview.flows")}
        value={unknownCounts.has("flows") ? UNKNOWN_VALUE : totalFlowCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.reportContracts")}
        label={t("ui.system.reportsTitle")}
        value={unknownCounts.has("reports") ? UNKNOWN_VALUE : totalReportCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.validationHistory")}
        label={t("ui.systemsOverview.runs")}
        value={unknownCounts.has("runs") ? UNKNOWN_VALUE : totalRunCount}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.missingSetup")}
        label={t("ui.systemsOverview.needsSetup")}
        value={setupKnown ? setupNeededCount : UNKNOWN_VALUE}
      />
      <SystemOverviewMetric
        description={t("ui.systemsOverview.firstRunDescription")}
        label={t("ui.systemsOverview.firstRunNeeded")}
        value={setupKnown ? firstRunNeededCount : UNKNOWN_VALUE}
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
  value: number | string;
}) {
  return (
    <article>
      <span className="summary-label">{label}</span>
      <strong>{value}</strong>
      <span className="muted">{description}</span>
    </article>
  );
}
