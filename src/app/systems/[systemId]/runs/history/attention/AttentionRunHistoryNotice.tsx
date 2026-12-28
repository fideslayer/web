import { Text } from "@mantine/core";
import { useTranslation } from "../../../../../../i18n";

type AttentionRunHistoryNoticeProps = {
  attentionOnly: boolean;
};

export function AttentionRunHistoryNotice({
  attentionOnly,
}: AttentionRunHistoryNoticeProps) {
  const { t } = useTranslation();

  if (!attentionOnly) return null;

  return (
    <Text c="var(--fl-color-text-default)" fw={600} role="status">
      {t("ui.system.runHistoryAttentionOnly")}
    </Text>
  );
}
