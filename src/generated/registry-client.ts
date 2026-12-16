import createClient from "openapi-fetch";
import type { paths } from "./registry";
import {
  getRegistryBaseUrl,
  registryOriginIsHosted,
} from "../registry/base-url";

type AccessTokenProvider = () => Promise<string | null>;

let accessTokenProvider: AccessTokenProvider | null = null;

// Absolute origin: openapi-fetch cannot build relative requests outside the browser.
export const registryClient = createClient<paths>({
  baseUrl: globalThis.location?.origin ?? "http://localhost",
});

// The base is per active workspace, so it is applied per request, not fixed at creation.
// The body is buffered as text: a stream body would need duplex: "half" in new Request.
registryClient.use({
  async onRequest({ request }) {
    const base = getRegistryBaseUrl();
    const url = new URL(request.url);
    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    const target = base
      ? new Request(`${base}${url.pathname}${url.search}`, {
          method: request.method,
          headers: request.headers,
          body: hasBody ? await request.clone().text() : undefined,
          redirect: request.redirect,
          signal: request.signal,
        })
      : request;
    const token = await accessTokenProvider?.();
    if (token && registryOriginIsHosted())
      target.headers.set("Authorization", `Bearer ${token}`);
    return target;
  },
});

export function setRegistryAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  accessTokenProvider = provider;
}
