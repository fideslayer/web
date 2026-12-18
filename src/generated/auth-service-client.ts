import createClient from "openapi-fetch";
import type { paths } from "./auth-service";

type AccessTokenProvider = () => Promise<string | null>;

export class UnauthorizedWorkspaceRequestError extends Error {
  constructor() {
    super("Your session has expired. Please sign in again.");
    this.name = "UnauthorizedWorkspaceRequestError";
  }
}

function isUnauthorizedResponse(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "error" in error &&
    error.error === "unauthorized"
  );
}

declare global {
  interface Window {
    __AUTH_SERVICE_BASE_URL__?: string;
    __API_BASE_URL__?: string;
  }
}

const authServiceBaseUrl =
  (typeof window !== "undefined" &&
    (window.__AUTH_SERVICE_BASE_URL__ || window.__API_BASE_URL__)) ||
  "";

let accessTokenProvider: AccessTokenProvider | null = null;

const authServiceClient = createClient<paths>({
  baseUrl: `${authServiceBaseUrl}/auth`,
});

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
  if (isUnauthorizedResponse(error)) {
    throw new UnauthorizedWorkspaceRequestError();
  }
  if (error || !data) {
    throw new Error("Unable to load your workspaces.");
  }
  return data;
}

export async function createWorkspace(name: string) {
  const { data, error } = await authServiceClient.POST("/v1/workspaces", {
    body: { name },
  });
  if (error || !data) {
    throw new Error("Unable to create the workspace.");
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

export async function archiveWorkspace(workspaceId: string) {
  const { data, error } = await authServiceClient.POST(
    "/v1/workspaces/{workspace_id}/archive",
    { params: { path: { workspace_id: workspaceId } } },
  );
  if (error || !data) {
    throw new Error("Unable to archive the workspace.");
  }
  return data;
}

export async function deleteAccount() {
  const { error, response } = await authServiceClient.DELETE("/v1/account");
  if (isUnauthorizedResponse(error)) {
    throw new UnauthorizedWorkspaceRequestError();
  }
  if (error || !response.ok) {
    throw new Error("Unable to delete your account.");
  }
}
