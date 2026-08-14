import type { components } from "../generated/auth-service";

type AccessTokenProvider = () => Promise<string | null>;

export type WorkspaceRole = components["schemas"]["WorkspaceRole"];
export type WorkspaceInvitationStatus =
  | "pending"
  | "accepted"
  | "revoked"
  | "expired";

export type WorkspaceInvitation = {
  id: string;
  workspace_id: string;
  email: string;
  role: WorkspaceRole;
  status: WorkspaceInvitationStatus;
  created_by: string;
  accepted_by?: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
};

export type CreateWorkspaceInvitationInput = {
  email: string;
  role: WorkspaceRole;
};

let accessTokenProvider: AccessTokenProvider | null = null;

export function setWorkspaceInvitationAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  accessTokenProvider = provider;
}

export function listWorkspaceInvitations(workspaceId: string) {
  return requestInvitationApi<WorkspaceInvitation[]>(
    `/v1/workspaces/${encodeURIComponent(workspaceId)}/invitations`,
  );
}

export function createWorkspaceInvitation(
  workspaceId: string,
  input: CreateWorkspaceInvitationInput,
) {
  return requestInvitationApi<WorkspaceInvitation>(
    `/v1/workspaces/${encodeURIComponent(workspaceId)}/invitations`,
    { method: "POST", body: JSON.stringify(input) },
  );
}

export function revokeWorkspaceInvitation(
  workspaceId: string,
  invitationId: string,
) {
  return requestInvitationApi<WorkspaceInvitation>(
    `/v1/workspaces/${encodeURIComponent(workspaceId)}/invitations/${encodeURIComponent(invitationId)}`,
    { method: "DELETE" },
  );
}

export function acceptWorkspaceInvitation(invitationId: string) {
  return requestInvitationApi<WorkspaceInvitation>(
    `/v1/workspace-invitations/${encodeURIComponent(invitationId)}/accept`,
    { method: "POST" },
  );
}

async function requestInvitationApi<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await accessTokenProvider?.();
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`Workspace invitations request failed: HTTP ${response.status}`);
  }
  return response.json();
}
