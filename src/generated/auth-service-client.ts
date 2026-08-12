import createClient from "openapi-fetch";
import type { paths } from "./auth-service";

type AccessTokenProvider = () => Promise<string | null>;

const apiBaseUrl =
  (typeof window !== "undefined" &&
    (window as Window & { __API_BASE_URL__?: string }).__API_BASE_URL__) ||
  "";

let accessTokenProvider: AccessTokenProvider | null = null;

const authServiceClient = createClient<paths>({ baseUrl: `${apiBaseUrl}/api` });

authServiceClient.use({
  async onRequest({ request }) {
    const token = await accessTokenProvider?.();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
  },
});

export function setAuthServiceAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  accessTokenProvider = provider;
}

export async function updateWorkspace(workspaceId: string, name: string) {
  const { data, error } = await authServiceClient.PATCH(
    "/v1/workspaces/{workspace_id}",
    {
      body: { name },
      params: { path: { workspace_id: workspaceId } },
    },
  );
  if (error || !data) {
    throw new Error("Unable to update the workspace name.");
  }
  return data;
}

export async function listWorkspaceAccessGrants(workspaceId: string) {
  const { data, error } = await authServiceClient.GET(
    "/v1/workspaces/{workspace_id}/access-grants",
    { params: { path: { workspace_id: workspaceId } } },
  );
  if (error || !data) throw new Error("Unable to load workspace access.");
  return data.grants;
}

export async function replaceWorkspaceAccessGrant(
  workspaceId: string,
  userId: string,
  permissions: paths["/v1/workspaces/{workspace_id}/access-grants/{user_id}"]["put"]["requestBody"]["content"]["application/json"]["permissions"],
) {
  const { data, error } = await authServiceClient.PUT(
    "/v1/workspaces/{workspace_id}/access-grants/{user_id}",
    {
      params: { path: { workspace_id: workspaceId, user_id: userId } },
      body: { permissions },
    },
  );
  if (error || !data) throw new Error("Unable to save workspace access.");
  return data;
}

export async function deleteWorkspaceAccessGrant(
  workspaceId: string,
  userId: string,
) {
  const { data, error } = await authServiceClient.DELETE(
    "/v1/workspaces/{workspace_id}/access-grants/{user_id}",
    { params: { path: { workspace_id: workspaceId, user_id: userId } } },
  );
  if (error || !data) throw new Error("Unable to revoke workspace access.");
  return data;
}

export async function listWorkspaces() {
  const { data, error } = await authServiceClient.GET("/v1/workspaces");
  if (error || !data) {
    throw new Error("Unable to load your workspaces.");
  }
  return data;
}
