import { Badge, SimpleGrid, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import type { WorkspaceImportPlan } from "../../../workspace-import/workspaceImportPlan";

export function PlanImportSummary({ plan }: { plan: WorkspaceImportPlan }) {
  const { t } = useTranslation();
  const warningCount = plan.warnings?.length ?? 0;
  const items = [
    {
      color: "gray",
      label: t("ui.workspaceImport.unchanged"),
      value: plan.summary.unchanged ?? 0,
    },
    {
      color: "teal",
      label: t("ui.workspaceImport.additions"),
      value: plan.summary.additions,
    },
    {
      color: "blue",
      label: t("ui.workspaceImport.updates"),
      value: plan.summary.updates,
    },
    {
      color: plan.summary.blockers > 0 ? "red" : "gray",
      label: t("ui.workspaceImport.blocked"),
      value: plan.summary.blockers,
    },
    {
      color: warningCount > 0 ? "yellow" : "gray",
      label: t("ui.workspaceImport.warnings"),
      value: warningCount,
    },
  ];
  return (
    <SimpleGrid className="plan-import-summary" cols={{ base: 1, sm: 5 }}>
      {items.map((item) => (
        <div className="plan-import-summary__item" key={item.label}>
          <Badge
            className={
              item.color === "yellow" ? "plan-import-warning-count" : undefined
            }
            color={item.color}
            radius={0}
            size="lg"
            variant="light"
          >
            {item.value}
          </Badge>
          <Text c="dimmed" fw={600} size="sm">
            {item.label}
          </Text>
        </div>
      ))}
    </SimpleGrid>
  );
}
