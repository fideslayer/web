import Link from "next/link"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { Button, TextInput } from "@mantine/core";
import { useEffect, useState } from "react";
import type { EnvironmentPromptDraft } from "../../RunSetupPage/runEnvironment";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";
import { EnvironmentRow } from "./EnvironmentRow";
import { SystemMembersManager } from "../system-members/SystemMembersManager";
import { APP_PATHS } from "../../../app/paths";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { workspaceUrlSegment } from "../../../auth/workspace/workspace-url";
import { useTranslation } from "../../../i18n";

interface SystemCardProps {
  environments: EnvironmentPromptDraft[];
  group: {
    systemId: string;
    systemName: string;
    environments: { environment: EnvironmentPromptDraft; index: number }[];
  };
  selectedId: string | undefined;
  onCreateEnvironment: (systemId?: string) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onSystemRename: (systemId: string, nextName: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}

export function SystemCard({
  environments,
  group,
  selectedId,
  onCreateEnvironment,
  onRemove,
  onSelect,
  onSystemRename,
  onUpdate,
}: SystemCardProps) {
  const { t } = useTranslation();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const [name, setName] = useState(group.systemName);
  useEffect(() => setName(group.systemName), [group.systemName]);
  return (
    <section className="system-card">
      <div className="system-card-header">
        <div>
          <span className="summary-label">
            <HelpLabel help={t("ui.report.runContext")}>
              {t("wf.setup.system")}
            </HelpLabel>
          </span>
          <strong>
            {group.systemId ? group.systemName : t("ui.env.sharedList")}
          </strong>
          <span className="muted">
            {group.environments.length} {t("ui.env.environments")}
          </span>
        </div>
        <div className="settings-actions">
          <HelpLabel help={t("ui.env.addPrompt")}>
            {t("wf.settings.addEnvironment")}
          </HelpLabel>
          <Button
            variant="default"
            onClick={() => onCreateEnvironment(group.systemId || undefined)}
          >
            {t("wf.settings.addEnvironment")}
          </Button>
          {group.systemId ? (
            <Link
              className="use-in-run-link"
              href={
                selectedWorkspace
                  ? APP_PATHS.workspaceSystem(
                      workspaceUrlSegment(selectedWorkspace.name),
                      group.systemId,
                    )
                  : APP_PATHS.system(group.systemId)
              }
            >
              {t("wf.setup.manageSystems")}
            </Link>
          ) : null}
        </div>
      </div>
      {group.systemId ? (
        <>
          <TextInput
            label={t("wf.settings.systemName")}
            aria-label={`${group.systemName} system display name`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => onSystemRename(group.systemId, name)}
          />
          <SystemMembersManager systemId={group.systemId} />
        </>
      ) : null}
      <div className="system-environment-list">
        {group.environments.map(({ environment, index }) => (
          <EnvironmentRow
            environment={environment}
            index={index}
            isSelected={environment.id === selectedId}
            key={environment.id}
            removeDisabled={environments.length === 1}
            onRemove={onRemove}
            onSelect={onSelect}
            onUpdate={onUpdate}
          />
        ))}
      </div>
    </section>
  );
}
