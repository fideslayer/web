import { cast } from "../type-assertions";
import createClient from "openapi-fetch";
import type { paths } from "./auth-service";

type AccessTokenProvider = () => Promise<string | null>;

const apiBaseUrl =
  (typeof window !== "undefined" &&
    cast<Window & { __API_BASE_URL__?: string }>(window).__API_BASE_URL__) ||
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

export async function listWorkspaces() {
  const { data, error } = await authServiceClient.GET("/v1/workspaces");
  if (error || !data) {
    throw new Error("Unable to load your workspaces.");
  }
  return data;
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
