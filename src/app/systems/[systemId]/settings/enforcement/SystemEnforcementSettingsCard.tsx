import { useState } from "react";
import { useTranslation } from "../../../../../i18n";
import { useSetPrGateEnforcementMutation } from "../../../../queries/workspaceData";
import type { SystemRecord } from "../../../../../system-records/systems";
import { SystemEnforcementForm } from "./SystemEnforcementForm";

type SystemEnforcementSettingsCardProps = {
  system: SystemRecord;
};

export function SystemEnforcementSettingsCard({
  system,
}: SystemEnforcementSettingsCardProps) {
  const { t } = useTranslation();
  const setEnforcement = useSetPrGateEnforcementMutation();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function change(enforcement: boolean) {
    setError(null);
    setSaved(false);
    try {
      await setEnforcement.mutateAsync({
        systemId: system.id,
        name: system.name,
        enforcement,
      });
      setSaved(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : t("ui.system.enforcementError"),
      );
    }
  }

  return (
    <div className="settings-card">
      <SystemEnforcementForm
        enforced={system.pr_gate_enforcement ?? true}
        error={error}
        isSaving={setEnforcement.isPending}
        onChange={(enforcement) => {
          void change(enforcement);
        }}
        saved={saved}
      />
    </div>
  );
}
