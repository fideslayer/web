import { Alert, Stack, Text } from "@mantine/core";
import { AlertTriangle } from "lucide-react";
import { useTranslation } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspaceImportPlan";

export function PlanImportWarnings({
  warnings,
}: {
  warnings: NonNullable<WorkspaceImportPlan["warnings"]>;
}) {
  const { t } = useTranslation();
  return (
    <Alert
      color="yellow"
      icon={<AlertTriangle aria-hidden="true" size={18} />}
      role="alert"
      title={t("ui.workspaceImport.warningsTitle")}
    >
      <Stack gap="xs">
        <Text size="sm">{t("ui.workspaceImport.warningsDescription")}</Text>
        <ul className="plan-import-warnings">
          {warnings.map((warning) => (
            <li key={`${warning.system}:${warning.flow}`}>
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
