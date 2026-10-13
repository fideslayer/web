import { Stack } from "@mantine/core";
import { useState } from "react";
import type { SystemMemberRole } from "../../../../systemAccessTypes";
import { useTranslation } from "../../../../i18n";
import {
  useRemoveSystemMemberMutation,
  useSystemMembersQuery,
  useUpsertSystemMemberMutation,
} from "../../../queries/systemMembers";
import { SystemAccessFeedback } from "./SystemAccessFeedback";
import { SystemAccessMemberForm } from "./SystemAccessMemberForm";
import { SystemAccessMemberDirectory } from "./SystemAccessMemberDirectory";
import { SystemAccessRemoveMemberConfirmation } from "./SystemAccessRemoveMemberConfirmation";

import {
  isSystemMemberRole,
  SYSTEM_MEMBER_ROLES,
  systemMemberRoleLabelKey,
} from "./systemMemberRoles";

type SystemAccessSettingsCardProperties = { systemId: string };

export function SystemAccessSettingsCard({
  systemId,
}: SystemAccessSettingsCardProperties) {
  const { t } = useTranslation();
  const membersQuery = useSystemMembersQuery(systemId);
  const upsertMember = useUpsertSystemMemberMutation(systemId);
  const removeMember = useRemoveSystemMemberMutation(systemId);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<SystemMemberRole>("viewer");
  const [memberToRemove, setMemberToRemove] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const members = membersQuery.data ?? [];
  const isSaving = upsertMember.isPending || removeMember.isPending;
  const roleOptions = SYSTEM_MEMBER_ROLES.map((value) => ({
    label: t(systemMemberRoleLabelKey(value)),
    value,
  }));

  const clearFeedback = () => {
    setError(null);
    setStatus(null);
  };
  const reportError = (error_: unknown, fallback: string) =>
    setError(error_ instanceof Error ? error_.message : fallback);

  async function saveMember() {
    const nextUserId = userId.trim();
    if (!nextUserId) return setError(t("ui.system.accessUserRequired"));
    const isExistingMember = members.some(
      (member) => member.user_id === nextUserId,
    );
    clearFeedback();
    try {
      await upsertMember.mutateAsync({ userId: nextUserId, role });
      setUserId("");
      setRole("viewer");
      setStatus(
        t(
          isExistingMember
            ? "ui.system.accessRoleSaved"
            : "ui.system.accessMemberAdded",
        ),
      );
    } catch (error_) {
      reportError(error_, t("ui.system.accessSaveError"));
    }
  }

  async function updateMemberRole(
    memberUserId: string,
    nextRole: string | null,
  ) {
    if (!isSystemMemberRole(nextRole)) return;
    clearFeedback();
    try {
      await upsertMember.mutateAsync({ userId: memberUserId, role: nextRole });
      setStatus(t("ui.system.accessRoleSaved"));
    } catch (error_) {
      reportError(error_, t("ui.system.accessSaveError"));
    }
  }

  async function deleteMember(memberUserId: string) {
    clearFeedback();
    await removeMember.mutateAsync(memberUserId);
    setStatus(t("ui.system.accessMemberRemoved"));
  }

  return (
    <section className="settings-card" aria-labelledby="system-access-title">
      <Stack gap="md">
        <div>
          <h3 id="system-access-title">{t("ui.system.accessTitle")}</h3>
          <p className="muted" id="system-access-description">
            {t("ui.system.accessDescription")}
          </p>
        </div>
        <SystemAccessFeedback
          error={error}
          isLoading={membersQuery.isPending}
          isQueryError={membersQuery.isError}
          isRefetching={membersQuery.isFetching}
          onRetry={() => void membersQuery.refetch()}
          status={status}
        />
        {!membersQuery.isPending && !membersQuery.isError ? (
          <>
            <SystemAccessMemberDirectory
              key={systemId}
              isSaving={isSaving}
              members={members}
              onRemove={setMemberToRemove}
              onUpdateRole={(memberUserId, nextRole) =>
                void updateMemberRole(memberUserId, nextRole)
              }
              roleOptions={roleOptions}
            />
            <SystemAccessMemberForm
              isSaving={upsertMember.isPending}
              onAdd={() => void saveMember()}
              onRoleChange={(nextRole) => {
                if (isSystemMemberRole(nextRole)) setRole(nextRole);
              }}
              onUserIdChange={(nextUserId) => {
                setUserId(nextUserId);
                clearFeedback();
              }}
              role={role}
              roleOptions={roleOptions}
              userId={userId}
            />
            <SystemAccessRemoveMemberConfirmation
              isPending={removeMember.isPending}
              onCancel={() => setMemberToRemove(null)}
              onConfirm={deleteMember}
              userId={memberToRemove}
            />
          </>
        ) : null}
      </Stack>
    </section>
  );
}
