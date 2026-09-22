import { Alert, Button, Group, Modal, Stack, Text } from "@mantine/core";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspaceImportPlan";
import { importedSystems } from "./importResult";
import { PlanImportSection } from "./PlanImportSection";
import { PlanImportSummary } from "./PlanImportSummary";
import "./plan-import-view.css";

interface PlanImportViewProperties {
  opened: boolean;
  plan: WorkspaceImportPlan;
  targetWorkspaceName: string;
  onApprove: () => Promise<unknown>;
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
  const [appliedSystems, setAppliedSystems] =
    useState<ReturnType<typeof importedSystems>>(null);
  const [error, setError] = useState<string | null>(null);
  const hasBlockers =
    plan.valid === false ||
    plan.summary.blockers > 0 ||
    (plan.blockers?.length ?? 0) > 0;
  const decide = async (action: () => Promise<unknown>, approve = false) => {
    if (isDeciding) return;
    setError(null);
    setIsDeciding(true);
    try {
      const result = await action();
      const systems = approve ? importedSystems(result) : null;
      if (approve && !systems)
        throw new Error(t("ui.workspaceImport.invalidResult"));
      if (systems) setAppliedSystems(systems);
      else onResolved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setIsDeciding(false);
    }
  };
  if (appliedSystems) {
    return (
      <Modal
        opened={opened}
        title={t("ui.workspaceImport.title")}
        onClose={onResolved}
      >
        <Stack>
          <Text role="status">{t("ui.workspaceImport.applied")}</Text>
          {appliedSystems.map((system) => (
            <Link
              href={`/systems/${encodeURIComponent(system.id)}`}
              key={system.id}
            >
              {system.name}
            </Link>
          ))}
          <Button onClick={onResolved}>{t("wf.settings.close")}</Button>
        </Stack>
      </Modal>
    );
  }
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
        {plan.blockers?.map((blocker, index) => (
          <Alert color="red" key={`${blocker.code}-${index}`}>
            {blocker.message}
          </Alert>
        ))}
        {plan.systems.map((system, index) => (
          <Stack gap="sm" key={`${system.name}-${index}`}>
            <PlanImportSection entries={[system]} title={system.name} />
            <PlanImportSection
              entries={plan.flows.filter(
                (flow) => flow.systemName === system.name,
              )}
              title={t("ui.workspaceImport.flows")}
            />
            <PlanImportSection
              entries={plan.environments.filter(
                (environment) => environment.systemName === system.name,
              )}
              title={t("ui.workspaceImport.environments")}
            />
          </Stack>
        ))}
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
            onClick={() => void decide(onApprove, true)}
          >
            {t("ui.workspaceImport.action")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
