import { useState } from "react";
import type {
  SystemMember,
  SystemMemberRole,
} from "../../../system-access/systemAccessTypes";
import {
  useRemoveSystemMemberMutation,
  useSystemMembersQuery,
  useUpsertSystemMemberMutation,
} from "../../../app/queries/access/systemMembers";
import { useTranslation } from "../../../i18n";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";
import { SystemMembersReady } from "./SystemMembersReady";
import { SystemMembersResourceState } from "../resource-state/SystemMembersResourceState";
import { systemMembersResourceState } from "../resource-state/system-members-resource-state";

interface SystemMembersManagerProps {
  systemId: string;
}

export function SystemMembersManager({ systemId }: SystemMembersManagerProps) {
  const { t } = useTranslation();
  const membersQuery = useSystemMembersQuery(systemId);
  const upsertMember = useUpsertSystemMemberMutation(systemId);
  const removeMemberMutation = useRemoveSystemMemberMutation(systemId);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<SystemMemberRole>("viewer");
  const [error, setError] = useState<string | null>(null);
  const members = membersQuery.data ?? [];
  const resourceState = systemMembersResourceState(
    membersQuery.isPending,
    membersQuery.isError,
  );
  const saving = upsertMember.isPending || removeMemberMutation.isPending;

  async function saveMember() {
    const nextUserId = userId.trim();
    if (!nextUserId) {
      setError(t("wf.settings.environmentName"));
      return;
    }
    setError(null);
    try {
      await upsertMember.mutateAsync({ userId: nextUserId, role });
      setUserId("");
      setRole("viewer");
    } catch (nextError) {
      setError(errorMessage(nextError));
    }
  }

  async function removeMember(member: SystemMember) {
    setError(null);
    try {
      await removeMemberMutation.mutateAsync(member.user_id);
    } catch (nextError) {
      setError(errorMessage(nextError));
    }
  }

  return (
    <section
      className="system-members-manager"
      aria-label={`${systemId} ${t("wf.settings.accessPolicy")}`}
    >
      <div className="system-members-heading">
        <div>
          <span className="summary-label">{t("wf.settings.accessPolicy")}</span>
          <strong>
            <HelpLabel help="Members are persisted through the System members API. They connect real users to owner, manager, or viewer roles for this System.">
              {t("wf.settings.accessPolicy")}
            </HelpLabel>
          </strong>
          <p className="muted">{t("wf.settings.accessPolicy")}</p>
        </div>
        <span className="access-chip">{t("wf.settings.accessPolicy")}</span>
      </div>
      <SystemMembersResourceState
        isRetrying={membersQuery.isFetching}
        onRetry={() => void membersQuery.refetch()}
        state={resourceState}
      />
      {resourceState === "ready" ? (
        <SystemMembersReady
          error={error}
          members={members}
          role={role}
          saving={saving}
          systemId={systemId}
          userId={userId}
          onRemove={(member) => void removeMember(member)}
          onRoleChange={setRole}
          onSave={() => void saveMember()}
          onUserIdChange={setUserId}
        />
      ) : null}
    </section>
  );
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "System members request failed.";
}
