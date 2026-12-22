import { Alert, Stack, Text } from "@mantine/core";
import { AlertTriangle } from "lucide-react";
import { useTranslation } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspace-import/workspaceImportPlan";

export function PlanImportWarnings({
  warnings,
}: {
  warnings: NonNullable<WorkspaceImportPlan["warnings"]>;
}) {
  const { t } = useTranslation();
  return (
    <Alert
      className="plan-import-warning-alert"
      color="yellow"
      radius={0}
      icon={<AlertTriangle aria-hidden="true" size={18} />}
      title={t("ui.workspaceImport.warningsTitle")}
    >
      <Stack gap="xs">
        <Text size="sm">{t("ui.workspaceImport.warningsDescription")}</Text>
        <ul className="plan-import-warnings">
          {warnings.map((warning, index) => (
            <li key={`${warning.system}:${warning.flow}:${index}`}>
              <Text fw={600} size="sm">
                {t("ui.workspaceImport.warningLine", {
                  system: warning.system,
                  flow: warning.flow,
                  rows: String(warning.rows),
                  limit: String(warning.limit),
                })}
              </Text>
              <Text size="sm">{warning.message}</Text>
            </li>
          ))}
        </ul>
      </Stack>
    </Alert>
  );
}
