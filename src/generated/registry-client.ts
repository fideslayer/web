import createClient from "openapi-fetch";
import type { paths } from "./registry";
import {
  activeRegistryWorkspaceId,
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry/registry-access";
import { remintRegistryAccess } from "../registry/registry-diagnostic-outbox";

type AccessTokenProvider = () => Promise<string | null>;

// Absolute origin: openapi-fetch cannot build relative requests outside the browser.
export const registryClient = createClient<paths>({
  baseUrl: globalThis.location?.origin ?? "http://localhost",
  fetch: sendWithRetryOn401,
});

// A 401 on a scoped token means it was revoked or the membership changed: drop it and retry the request once.
// The global fetch is resolved per call, so a replaced one (tests, polyfills) is honored.
// The workspace whose token a request carries, recorded when the request is built.
const workspaceOfRequest = new WeakMap<Request, string | null>();

async function sendWithRetryOn401(request: Request): Promise<Response> {
  const retry = request.clone();
  const workspaceUsed = workspaceOfRequest.get(request) ?? null;
  const response = await globalThis.fetch(request);
  if (response.status !== 401 || !retry.headers.has("authorization")) {
    return response;
  }
  // After a workspace switch the 401 belongs to the old registry: keep the new workspace's token and do not retry.
  if (activeRegistryWorkspaceId() !== workspaceUsed) return response;
  // A sign-out or a failed mint keeps the original 401 response: the caller's existing 401 handling applies.
  const access = await remintRegistryAccess(
    response.status,
    await response.clone().text(),
  );
  if (!access) return response;
  const { baseUrl, token, workspaceId } = access;
  // After a sign-out there is no token: the original 401 stands. The URL already holds the registry path, so retry
  // only with a token of the same workspace, on the same registry.
  if (
    !token ||
    workspaceId !== workspaceUsed ||
    !retry.url.startsWith(`${baseUrl}/`)
  ) {
    return response;
  }
  void response.body?.cancel();
  const headers = new Headers(retry.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return globalThis.fetch(
    new Request(retry.url, {
      method: retry.method,
      headers,
      // A request without a body (DELETE, for example) is retried without one.
      body: retry.body === null ? undefined : await retry.text(),
      redirect: retry.redirect,
      credentials: retry.credentials,
      mode: retry.mode,
      cache: retry.cache,
      keepalive: retry.keepalive,
      signal: retry.signal,
    }),
  );
}

// Each request goes to the active workspace registry with its scoped token.
registryClient.use({
  async onRequest({ request }) {
    const { baseUrl, token, workspaceId } = await getRegistryAccess({
      signal: request.signal,
    });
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
    workspaceOfRequest.set(target, workspaceId);
    return target;
  },
});

export function setRegistryAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  setRegistryUserTokenProvider(provider);
}
