import {
  Alert,
  Badge,
  Button,
  Group,
  Modal,
  SimpleGrid,
  Stack,
  Text,
} from "@mantine/core";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspaceImportPlan";
import { PlanImportSection } from "./PlanImportSection";
import "./plan-import-view.css";

interface PlanImportViewProperties {
  opened: boolean;
  plan: WorkspaceImportPlan;
  targetWorkspaceName: string;
  onApply: () => Promise<void>;
  onClose: () => void;
}

function PlanSummary({ plan }: { plan: WorkspaceImportPlan }) {
  const { t } = useTranslation();
  const items = [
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
  ];
  return (
    <SimpleGrid className="plan-import-summary" cols={{ base: 1, sm: 3 }}>
      {items.map((item) => (
        <div className="plan-import-summary__item" key={item.label}>
          <Badge color={item.color} size="lg" variant="light">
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

export function PlanImportView({
  opened,
  plan,
  targetWorkspaceName,
  onApply,
  onClose,
}: PlanImportViewProperties) {
  const { t } = useTranslation();
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasBlockers = plan.summary.blockers > 0;
  const apply = async () => {
    setError(null);
    setIsApplying(true);
    try {
      await onApply();
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <Modal
      centered
      opened={opened}
      size="xl"
      title={t("ui.workspaceImport.title")}
      onClose={onClose}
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
        <PlanSummary plan={plan} />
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
            title="ui.workspaceImport.systems"
          />
          <PlanImportSection
            entries={plan.flows}
            title="ui.workspaceImport.flows"
          />
          <PlanImportSection
            entries={plan.environments}
            title="ui.workspaceImport.environments"
          />
        </div>
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            {t("ui.workspaceImport.cancel")}
          </Button>
          <Button
            disabled={hasBlockers}
            loading={isApplying}
            onClick={() => void apply()}
          >
            {t("ui.workspaceImport.action")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
