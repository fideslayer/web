import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import type { EnvironmentSaveBarProps } from "./environmentSettingsTypes";

export function EnvironmentSaveBar({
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
        <p className="muted">{t("ui.env.saveDescription")}</p>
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
