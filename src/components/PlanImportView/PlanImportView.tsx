import { Alert, Button, Group, Modal, Stack, Text } from "@mantine/core";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspaceImportPlan";
import { PlanImportSection } from "./PlanImportSection";
import { PlanImportSummary } from "./PlanImportSummary";
import "./plan-import-view.css";

interface PlanImportViewProperties {
  opened: boolean;
  plan: WorkspaceImportPlan;
  targetWorkspaceName: string;
  onApprove: () => Promise<void>;
  onDeny: () => Promise<void>;
  onResolved: () => void;
}

export function PlanImportView({
  opened,
  plan,
  targetWorkspaceName,
  onApprove,
  onDeny,
  onResolved,
}: PlanImportViewProperties) {
  const { t } = useTranslation();
  const [isDeciding, setIsDeciding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasBlockers = plan.summary.blockers > 0;
  const decide = async (action: () => Promise<void>) => {
    if (isDeciding) return;
    setError(null);
    setIsDeciding(true);
    try {
      await action();
      onResolved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setIsDeciding(false);
    }
  };

  return (
    <Modal
      centered
      opened={opened}
      size="xl"
      title={t("ui.workspaceImport.title")}
      onClose={() => void decide(onDeny)}
    >
      <Stack gap="lg">
        <div>
          <Text c="dimmed">
            {t("ui.workspaceImport.description", {
              workspace: targetWorkspaceName,
            })}
          </Text>
          <Group gap="xs" mt="sm">
            <ShieldCheck aria-hidden="true" size={16} />
            <Text fw={600} size="sm">
              {t("ui.workspaceImport.safeNotice")}
            </Text>
          </Group>
        </div>
        <PlanImportSummary plan={plan} />
        {hasBlockers ? (
          <Alert
            color="red"
            icon={<AlertTriangle aria-hidden="true" size={18} />}
          >
            {t("ui.workspaceImport.blockerDescription")}
          </Alert>
        ) : null}
        {error ? <Alert color="red">{error}</Alert> : null}
        <div className="plan-import-grid">
          <PlanImportSection
            entries={plan.systems}
            title={t("ui.workspaceImport.systems")}
          />
          <PlanImportSection
            entries={plan.flows}
            title={t("ui.workspaceImport.flows")}
          />
          <PlanImportSection
            entries={plan.environments}
            title={t("ui.workspaceImport.environments")}
          />
        </div>
        <Group justify="flex-end">
          <Button
            loading={isDeciding}
            variant="default"
            onClick={() => void decide(onDeny)}
          >
            {t("ui.workspaceImport.cancel")}
          </Button>
          <Button
            disabled={hasBlockers || isDeciding}
            loading={isDeciding}
            onClick={() => void decide(onApprove)}
          >
            {t("ui.workspaceImport.action")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
