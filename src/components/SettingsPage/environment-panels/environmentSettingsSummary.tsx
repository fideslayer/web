import { useTranslation } from "../../../i18n";
import type { EnvironmentPromptDraft } from "../../RunSetupPage/runEnvironment";

export function EnvironmentSummary({
  completeCount,
  environments,
  selected,
}: {
  completeCount: number;
  environments: EnvironmentPromptDraft[];
  selected: EnvironmentPromptDraft | undefined;
}) {
  const { t } = useTranslation();
  const systemCount = new Set(
    environments.flatMap((environment) =>
      environment.systemId ? [environment.systemId] : [],
    ),
  ).size;
  return (
    <section
      className="environment-summary-grid"
      aria-label={t("ui.env.environments")}
    >
      <SummaryItem
        label={t("ui.env.managedSystems")}
        value={systemCount}
        note={t("ui.env.managedSystemsNote")}
      />
      <SummaryItem
        label={t("ui.env.environments")}
        value={environments.length}
        note={t("ui.env.environmentsNote")}
      />
      <SummaryItem
        label={t("ui.env.ready")}
        value={completeCount}
        note={t("ui.env.readyNote")}
      />
      <SummaryItem
        label={t("ui.env.selectedPreview")}
        value={
          selected?.systemId ? t("ui.env.systemList") : t("ui.env.sharedList")
        }
        note={
          selected?.name.trim()
            ? `${selected.name.trim()} ${t("ui.env.environment")}`
            : t("ui.env.previewFirst")
        }
      />
    </section>
  );
}

function SummaryItem({
  label,
  note,
  value,
}: {
  label: string;
  note: string;
  value: number | string;
}) {
  return (
    <article>
      <span className="summary-label">{label}</span>
      <strong>{value}</strong>
      <span className="muted">{note}</span>
    </article>
  );
}
