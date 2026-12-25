import createClient from "openapi-fetch";
import type { paths } from "./registry";
import {
  activeRegistryWorkspaceId,
  clearRegistryAccess,
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry/registry-access";
import { logRegistryMintFailure } from "../auth/diagnostics/auth0-token-diagnostics";

type AccessTokenProvider = () => Promise<string | null>;

// Absolute origin: openapi-fetch cannot build relative requests outside the browser.
export const registryClient = createClient<paths>({
  baseUrl: globalThis.location?.origin ?? "http://localhost",
  fetch: sendWithRetryOn401,
});

// A 401 on a scoped token means it was revoked or the membership changed: drop it and retry the request once.
// The global fetch is resolved per call, so a replaced one (tests, polyfills) is honored.
async function sendWithRetryOn401(request: Request): Promise<Response> {
  const retry = request.clone();
  const workspaceAtStart = activeRegistryWorkspaceId();
  const response = await globalThis.fetch(request);
  if (response.status !== 401 || !retry.headers.has("authorization")) {
    return response;
  }
  // After a workspace switch the 401 belongs to the old registry: keep the new workspace's token and do not retry.
  if (activeRegistryWorkspaceId() !== workspaceAtStart) return response;
  clearRegistryAccess();
  // If a new token cannot be minted, the original 401 response is returned, as before.
  let access: Awaited<ReturnType<typeof getRegistryAccess>>;
  try {
    access = await getRegistryAccess();
  } catch (error: unknown) {
    logRegistryMintFailure(error);
    return response;
  }
  const { baseUrl, token } = access;
  // The request URL already holds the registry path. Retry only when the new access has the same registry origin.
  if (!retry.url.startsWith(`${baseUrl}/`)) return response;
  void response.body?.cancel();
  const hasBody = retry.method !== "GET" && retry.method !== "HEAD";
  const headers = new Headers(retry.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return globalThis.fetch(
    new Request(retry.url, {
      method: retry.method,
      headers,
      body: hasBody ? await retry.text() : undefined,
      redirect: retry.redirect,
      signal: retry.signal,
    }),
  );
}

// Each request goes to the active workspace registry with its scoped token.
registryClient.use({
  async onRequest({ request }) {
    const { baseUrl, token } = await getRegistryAccess();
    if (!baseUrl) return request;
    const url = new URL(request.url);
    // The body is buffered as text: a stream body would need duplex: "half" in new Request.
    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    const target = new Request(`${baseUrl}${url.pathname}${url.search}`, {
      method: request.method,
      headers: request.headers,
      body: hasBody ? await request.clone().text() : undefined,
      redirect: request.redirect,
      signal: request.signal,
    });
    if (token) target.headers.set("Authorization", `Bearer ${token}`);
    return target;
  },
});

export function setRegistryAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  setRegistryUserTokenProvider(provider);
}
