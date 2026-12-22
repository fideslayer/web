import { Button, Group } from "@mantine/core";
import { useTranslation } from "../../../../../../i18n";

type RunHistoryResetButtonProps = {
  disabled: boolean;
  onReset: () => void;
};

export function RunHistoryResetButton({
  disabled,
  onReset,
}: RunHistoryResetButtonProps) {
  const { t } = useTranslation();

  return (
    <Group justify="flex-end" mt="md">
      <Button
        disabled={disabled}
        onClick={onReset}
        type="button"
        variant="default"
      >
        {t("ui.system.clearRunFilters")}
      </Button>
    </Group>
  );
}
