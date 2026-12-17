import { Button } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";

interface EnvironmentSaveBarProps {
  managementOnly?: boolean;
  loading: boolean;
  saved: boolean;
  saving: boolean;
  onReset: () => void;
  onSave: () => void;
}
export function EnvironmentSaveBar({
  managementOnly = false,
  loading,
  saved,
  saving,
  onReset,
  onSave,
}: EnvironmentSaveBarProps) {
  const { t } = useTranslation();
  return (
    <div className="environment-save-bar">
      <div>
        <strong>
          <HelpLabel
            help={saved ? t("ui.env.saved") : t("ui.env.reviewBeforeSave")}
          >
            {saved ? t("ui.env.saved") : t("ui.env.reviewBeforeSave")}
          </HelpLabel>
        </strong>
        {!managementOnly ? (
          <p className="muted">{t("ui.env.saveDescription")}</p>
        ) : null}
      </div>
      <div className="settings-actions">
        <HelpLabel help={t("ui.env.resetDefaults")}>
          {t("ui.env.resetDefaults")}
        </HelpLabel>
        <Button variant="default" disabled={saving} onClick={onReset}>
          {t("ui.env.resetDefaults")}
        </Button>
        <HelpLabel help={t("ui.env.saveEnvironments")}>
          {t("ui.env.saveEnvironments")}
        </HelpLabel>
        <Button disabled={saving || loading} onClick={onSave}>
          {saving ? t("ui.env.saving") : t("ui.env.saveSystem")}
        </Button>
      </div>
    </div>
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
