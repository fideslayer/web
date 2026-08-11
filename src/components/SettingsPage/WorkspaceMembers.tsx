/* eslint-disable i18next/no-literal-string */
import {
  Alert,
  Button,
  Group,
  Select,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useState } from "react";
import {
  useCreateWorkspaceMembershipMutation,
  useRemoveWorkspaceMembershipMutation,
  useWorkspaceMembershipsQuery,
  useUpdateWorkspaceMembershipMutation,
} from "../../app/queries/workspaceMemberships";
import type { WorkspaceMembershipRole } from "../../workspaceAccessTypes";
import { WorkspaceMembersTable } from "./WorkspaceMembersTable";

const roleOptions = ["owner", "member"] as const;

export function WorkspaceMembers({ workspaceId }: { workspaceId: string }) {
  const membershipsQuery = useWorkspaceMembershipsQuery(workspaceId);
  const createMembership = useCreateWorkspaceMembershipMutation(workspaceId);
  const updateMembership = useUpdateWorkspaceMembershipMutation(workspaceId);
  const removeMembership = useRemoveWorkspaceMembershipMutation(workspaceId);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<WorkspaceMembershipRole>("member");
  const [error, setError] = useState<string | null>(null);
  const memberships = membershipsQuery.data ?? [];
  const isSaving =
    createMembership.isPending ||
    updateMembership.isPending ||
    removeMembership.isPending;

  async function addMember() {
    const nextUserId = userId.trim();
    if (!nextUserId) {
      setError("Enter a user ID to add a workspace member.");
      return;
    }
    setError(null);
    try {
      await createMembership.mutateAsync({ userId: nextUserId, role });
      setUserId("");
      setRole("member");
    } catch (nextError) {
      setError(errorMessage(nextError));
    }
  }

  async function changeRole(userId: string, role: WorkspaceMembershipRole) {
    setError(null);
    try {
      await updateMembership.mutateAsync({ userId, role });
    } catch (nextError) {
      setError(errorMessage(nextError));
    }
  }

  async function removeMember(userId: string) {
    setError(null);
    try {
      await removeMembership.mutateAsync(userId);
    } catch (nextError) {
      setError(errorMessage(nextError));
    }
  }

  return (
    <section aria-labelledby="workspace-members-title">
      <Stack gap="md">
        <div>
          <Text fw={600} id="workspace-members-title">
            Workspace members
          </Text>
          <Text c="gray.7" size="sm">
            Owners can grant, update, or revoke persisted workspace access.
          </Text>
        </div>
        {membershipsQuery.isLoading ? (
          <Text c="dimmed">Loading members…</Text>
        ) : null}
        {membershipsQuery.error || error ? (
          <Alert color="red" title="Workspace membership request failed">
            {error ?? errorMessage(membershipsQuery.error)}
          </Alert>
        ) : null}
        <WorkspaceMembersTable
          isSaving={isSaving}
          memberships={memberships}
          onChangeRole={(userId, role) => void changeRole(userId, role)}
          onRemove={(userId) => void removeMember(userId)}
        />
        {!membershipsQuery.isLoading && memberships.length === 0 ? (
          <Text c="dimmed" size="sm">
            No members have been added to this workspace yet.
          </Text>
        ) : null}
        <Group align="end" grow>
          <TextInput
            label="User ID"
            placeholder="auth0|user-id"
            value={userId}
            onChange={(event) => setUserId(event.currentTarget.value)}
          />
          <Select
            data={roleOptions}
            label="Role"
            value={role}
            onChange={(value) =>
              value && setRole(value as WorkspaceMembershipRole)
            }
          />
          <Button disabled={isSaving} onClick={() => void addMember()}>
            Add member
          </Button>
        </Group>
      </Stack>
    </section>
  );
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Request failed.";
}
