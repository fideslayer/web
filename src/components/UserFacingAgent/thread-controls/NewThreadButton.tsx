import { Button } from "@mantine/core";
import { MessageSquarePlus } from "lucide-react";
import { useTranslation } from "../../../i18n";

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
      className="user-facing-agent-new-thread"
      size="xs"
      variant="light"
      leftSection={
        <MessageSquarePlus size={14} strokeWidth={2.2} aria-hidden="true" />
      }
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
