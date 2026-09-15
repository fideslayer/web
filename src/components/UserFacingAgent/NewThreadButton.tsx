import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";

export function NewThreadButton({
  onClick,
  disabled = false,
}: {
  onClick: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Button
      size="xs"
      variant="subtle"
      onClick={onClick}
      disabled={disabled}
      title={t("agent.newThread.hint")}
      aria-description={t("agent.newThread.hint")}
      aria-label={t("agent.newThread.label")}
    >
      {t("agent.newThread.label")}
    </Button>
  );
}
