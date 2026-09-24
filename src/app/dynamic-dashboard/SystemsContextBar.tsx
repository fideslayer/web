import { Alert, Button, Group, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
export function SystemsContextBar({
  name,
  open,
  canShow,
  pending,
  failed,
  page,
  pages,
  onShow,
  onClose,
  onClear,
}: {
  name: string | undefined;
  open: boolean;
  canShow: boolean;
  pending: boolean;
  failed: boolean;
  page: number;
  pages: number;
  onShow: () => void;
  onClose: () => void;
  onClear: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="systems-context-bar">
      {open && (
        <Stack gap={2} mb="xs">
          <Text size="sm" className="systems-context-bar-heading">
            {t("app.dashboard.picker.heading")}
          </Text>
          <Text size="xs" className="systems-context-bar-helper">
            {t("app.dashboard.picker.helper")}
          </Text>
        </Stack>
      )}
      <Group justify="space-between" gap="xs" wrap="nowrap">
        <Text
          size="sm"
          role="status"
          truncate="end"
          style={{ flex: 1, minWidth: 0 }}
        >
          {name
            ? t("app.dashboard.workspaceSystems.selected", { name })
            : t("app.dashboard.workspaceSystems.none")}
        </Text>
        <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
          {open && (
            <Text size="sm">
              {t("app.dashboard.picker.page", {
                page: String(page + 1),
                pages: String(pages),
              })}
            </Text>
          )}
          <Button
            size="xs"
            variant="default"
            disabled={pending || (!open && !canShow)}
            onClick={open ? onClose : onShow}
          >
            {t(
              open
                ? "app.dashboard.picker.close"
                : "app.dashboard.picker.change",
            )}
          </Button>
          {name && (
            <Button size="xs" variant="subtle" onClick={onClear}>
              {t("app.dashboard.workspaceSystems.clear")}
            </Button>
          )}
        </Group>
      </Group>
      {failed && (
        <Alert color="red" role="alert">
          {t("app.dashboard.picker.error")}
        </Alert>
      )}
    </div>
  );
}
