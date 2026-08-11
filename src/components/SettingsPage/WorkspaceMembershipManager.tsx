/* eslint-disable i18next/no-literal-string */
import { Alert, NativeSelect, Stack } from "@mantine/core";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { useWorkspacesQuery } from "../../app/queries/workspaceMemberships";
import { WorkspaceMembers } from "./WorkspaceMembers";

export function WorkspaceMembershipManager() {
  const { selectedWorkspaceId, setSelectedWorkspaceId, workspaceIds } =
    useWorkspaceContext();
  const workspacesQuery = useWorkspacesQuery();
  const workspaceNames = new Map(
    (workspacesQuery.data ?? []).map((workspace) => [
      workspace.id,
      workspace.name,
    ]),
  );

  if (!selectedWorkspaceId) {
    return (
      <Alert color="yellow" title="No workspace selected">
        Select a workspace before managing its members.
      </Alert>
    );
  }

  return (
    <Stack gap="md">
      <NativeSelect
        aria-label="Selected workspace"
        data={workspaceIds.map((workspaceId) => ({
          value: workspaceId,
          label: workspaceNames.get(workspaceId) ?? workspaceId,
        }))}
        label="Workspace"
        value={selectedWorkspaceId}
        onChange={(event) => setSelectedWorkspaceId(event.currentTarget.value)}
      />
      {workspacesQuery.error ? (
        <Alert color="yellow" title="Workspace names unavailable">
          {errorMessage(workspacesQuery.error)}
        </Alert>
      ) : null}
      <WorkspaceMembers workspaceId={selectedWorkspaceId} />
    </Stack>
  );
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Request failed.";
}
