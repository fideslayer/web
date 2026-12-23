import { Alert, Stack, Switch } from "@mantine/core";
import { useTranslation } from "../../../../../i18n";

type SystemEnforcementFormProps = {
  enforced: boolean;
  error: string | null;
  isSaving: boolean;
  onChange: (enforced: boolean) => void;
  saved: boolean;
};

export function SystemEnforcementForm({
  enforced,
  error,
  isSaving,
  onChange,
  saved,
}: SystemEnforcementFormProps) {
  const { t } = useTranslation();
  return (
    <Stack gap="sm">
      <div>
        <h3>{t("ui.system.enforcementTitle")}</h3>
        <p className="muted">{t("ui.system.enforcementDescription")}</p>
      </div>
      <Switch
        checked={enforced}
        description={
          enforced
            ? t("ui.system.enforcementStateOn")
            : t("ui.system.enforcementStateOff")
        }
        disabled={isSaving}
        label={t("ui.system.enforcementLabel")}
        onChange={(event) => {
          onChange(event.currentTarget.checked);
        }}
      />
      {error ? <Alert color="red">{error}</Alert> : null}
      {saved ? (
        <Alert color="green" role="status">
          {t("ui.system.enforcementSaved")}
        </Alert>
      ) : null}
    </Stack>
  );
}
