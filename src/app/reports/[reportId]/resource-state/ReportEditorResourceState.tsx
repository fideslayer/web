import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import type { ReportEditorResourceState as ResourceState } from "./report-editor-resource-state";

type ReportEditorResourceStateProperties = {
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
};

export function ReportEditorResourceState({
  onRetry,
  state,
}: ReportEditorResourceStateProperties) {
  const { t } = useTranslation();

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text>{t("ui.workspaceReports.loading")}</Text>
      </Group>
    );

  return (
    <Alert
      color="red"
      role="alert"
      title={t("ui.workspaceReports.editorLoadFailed")}
    >
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.workspaceReports.editorLoadFailedDescription")}</Text>
        <Button onClick={onRetry} variant="light">
          {t("ui.workspaceReports.editorRetry")}
        </Button>
      </Stack>
    </Alert>
  );
}
