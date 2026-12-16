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
  }
}

const authServiceBaseUrl =
  (typeof window !== "undefined" && window.__AUTH_SERVICE_BASE_URL__) || "";

let accessTokenProvider: AccessTokenProvider | null = null;

// Absolute origin: openapi-fetch cannot build relative requests outside the browser.
const authServiceOrigin =
  authServiceBaseUrl ||
  (typeof window === "undefined" ? "http://localhost" : window.location.origin);
const authServiceClient = createClient<paths>({
  baseUrl: `${authServiceOrigin}/auth`,
  // Resolve fetch per call, so a replaced global fetch (tests, polyfills) is honored.
  fetch: (request) => globalThis.fetch(request),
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

// The user token is sent explicitly: this call mints the scoped token, so it never uses one.
export async function issueRegistryToken(
  workspaceId: string,
  userToken: string,
) {
  const { data, error, response } = await authServiceClient.POST(
    "/v1/workspaces/{workspace_id}/registry-token",
    {
      headers: { Authorization: `Bearer ${userToken}` },
      params: { path: { workspace_id: workspaceId } },
    },
  );
  if (response.status === 403) {
    throw new Error("You are not a member of this workspace.");
  }
  if (error || !data) {
    throw new Error(
      `Unable to get registry access: HTTP ${String(response.status)}`,
    );
  }
  return data;
}

export async function setWorkspaceRegistryUrl(
  workspaceId: string,
  registryUrl: string | null,
) {
  const { data, error, response } = await authServiceClient.PUT(
    "/v1/workspaces/{workspace_id}/registry-url",
    {
      body: { registry_url: registryUrl },
      params: { path: { workspace_id: workspaceId } },
    },
  );
  if (response.status === 403) {
    throw new Error("Only workspace owners can change the registry URL.");
  }
  if (error || !data) {
    throw new Error("Unable to update the registry URL.");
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
