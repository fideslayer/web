import { useTranslation } from "../../i18n";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { environmentKey } from "../../environmentRef";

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
    environments.map(
      (environment) => environment.systemName?.trim() || "Primary website",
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
        value={selected?.systemName?.trim() || t("ui.env.none")}
        note={
          environmentKey(selected?.reference)
            ? `${environmentKey(selected?.reference)} ${t("ui.env.environment")}`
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
