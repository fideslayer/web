import { Button, SimpleGrid, Stack, Text } from "@mantine/core";
import { ClipboardList, FileText, Play, Sparkles } from "lucide-react";
import { useTranslation } from "../../../../i18n";
import "./quick-actions.css";

const QUICK_ACTIONS = [
  { id: "create-flow", icon: Sparkles },
  { id: "run-system", icon: Play },
  { id: "review-reports", icon: FileText },
  { id: "inspect-runs", icon: ClipboardList },
] as const;

type QuickActionId = (typeof QUICK_ACTIONS)[number]["id"];
type QuickActionsBlockProps = {
  onAction?: (action: QuickActionId) => void;
};

export function QuickActionsBlock({ onAction }: QuickActionsBlockProps) {
  const { t } = useTranslation();
  return (
    <Stack className="dashboard-quick-actions" gap="xs">
      <Text className="dashboard-quick-actions-description" size="sm">
        {t("app.dashboard.quickActions.description")}
      </Text>
      <SimpleGrid cols={2} spacing="xs">
        {QUICK_ACTIONS.map(({ id, icon: Icon }) => (
          <Button
            className="dashboard-quick-action"
            key={id}
            leftSection={
              <Icon aria-hidden="true" focusable={false} size={16} />
            }
            variant="default"
            onClick={() => onAction?.(id)}
          >
            {t(`app.dashboard.quickActions.${id}`)}
          </Button>
        ))}
      </SimpleGrid>
    </Stack>
  );
}
