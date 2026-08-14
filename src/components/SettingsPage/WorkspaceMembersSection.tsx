import { Alert, Button, Group, Select, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import {
  useCreateWorkspaceInvitationMutation,
  useRevokeWorkspaceInvitationMutation,
  useWorkspaceInvitationsQuery,
} from "../../app/queries/workspaceInvitations";
import type {
  WorkspaceInvitation,
  WorkspaceRole,
} from "../../auth/workspace-invitations";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { useTranslation } from "../../i18n";

export function WorkspaceMembersSection() {
  const { t } = useTranslation();
  const pendingInvitationTitle = t("ui.settings.invitationsPendingTitle");
  const roleOptions = [
    { value: "owner", label: t("ui.settings.invitationRoleOwner") },
    { value: "member", label: t("ui.settings.invitationRoleMember") },
  ];
  const { selectedWorkspaceId } = useWorkspaceContext();
  const invitationsQuery = useWorkspaceInvitationsQuery(selectedWorkspaceId);
  const createInvitation = useCreateWorkspaceInvitationMutation(
    selectedWorkspaceId ?? "",
  );
  const revokeInvitation = useRevokeWorkspaceInvitationMutation(
    selectedWorkspaceId ?? "",
  );
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceRole>("member");
  const [error, setError] = useState<string | null>(null);
  const pendingInvitations = (invitationsQuery.data ?? []).filter(
    ({ status }) => status === "pending",
  );
  const isSaving = createInvitation.isPending || revokeInvitation.isPending;
  async function inviteMember() {
    if (!selectedWorkspaceId || !email.trim()) return;
    setError(null);
    try {
      await createInvitation.mutateAsync({ email: email.trim(), role });
      setEmail("");
      setRole("member");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : t("ui.settings.invitationCreateError"),
      );
    }
  }
  async function revokeInvitationFor(invitation: WorkspaceInvitation) {
    if (!selectedWorkspaceId) return;
    setError(null);
    try {
      await revokeInvitation.mutateAsync(invitation.id);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : t("ui.settings.invitationRevokeError"),
      );
    }
  }

  return (
    <div className="settings-card" aria-labelledby="workspace-members-title">
      <Stack gap="sm">
        <div>
          <h3 id="workspace-members-title">
            {t("ui.settings.workspaceMembersTitle")}
          </h3>
          <p className="muted">
            {t("ui.settings.workspaceMembersDescription")}
          </p>
        </div>
        <Alert color="blue.9" title={pendingInvitationTitle} variant="filled">
          {t("ui.settings.invitationsPendingNotice")}
        </Alert>
        {!selectedWorkspaceId ? (
          <Alert color="yellow">{t("ui.settings.noWorkspaceSelected")}</Alert>
        ) : (
          <>
            <Group align="end" className="workspace-invitation-form" grow>
              <TextInput
                label={t("ui.settings.invitationEmail")}
                placeholder={t("ui.settings.invitationEmailPlaceholder")}
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
              />
              <Select
                aria-label={t("ui.settings.invitationRole")}
                data={roleOptions}
                label={t("ui.settings.invitationRole")}
                value={role}
                onChange={(value) => {
                  if (value === "owner" || value === "member") setRole(value);
                }}
              />
              <Button
                disabled={!email.trim()}
                loading={createInvitation.isPending}
                onClick={() => void inviteMember()}
              >
                {t("ui.settings.createInvitation")}
              </Button>
            </Group>
            {invitationsQuery.isLoading ? (
              <p className="muted">{t("ui.settings.invitationsLoading")}</p>
            ) : null}
            {invitationsQuery.error || error ? (
              <Alert color="red" role="alert">
                {error ?? invitationsQuery.error?.message}
              </Alert>
            ) : null}
            <Stack gap="xs">
              {pendingInvitations.map((invitation) => (
                <Group justify="space-between" key={invitation.id} wrap="wrap">
                  <div>
                    <strong>{invitation.email}</strong>
                    <p className="muted">
                      {t("ui.settings.invitationStatusPending")} ·{" "}
                      {invitation.role === "owner"
                        ? t("ui.settings.invitationRoleOwner")
                        : t("ui.settings.invitationRoleMember")}
                    </p>
                  </div>
                  <Button
                    color="red"
                    disabled={isSaving}
                    onClick={() => void revokeInvitationFor(invitation)}
                    variant="light"
                  >
                    {t("ui.settings.revokeInvitation")}
                  </Button>
                </Group>
              ))}
              {!invitationsQuery.isLoading &&
              pendingInvitations.length === 0 ? (
                <p className="muted">{t("ui.settings.noPendingInvitations")}</p>
              ) : null}
            </Stack>
          </>
        )}
      </Stack>
    </div>
  );
}
