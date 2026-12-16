import createClient from "openapi-fetch";
import type { paths } from "./registry";
import { getRegistryBaseUrl } from "../registry-base-url";

type AccessTokenProvider = () => Promise<string | null>;

let accessTokenProvider: AccessTokenProvider | null = null;

// Absolute origin: openapi-fetch cannot build relative requests outside the browser.
export const registryClient = createClient<paths>({
  baseUrl:
    typeof window === "undefined" ? "http://localhost" : window.location.origin,
});

// The base is per active workspace, so it is applied per request, not fixed at creation.
registryClient.use({
  async onRequest({ request }) {
    const base = getRegistryBaseUrl();
    const url = new URL(request.url);
    const target = base
      ? new Request(`${base}${url.pathname}${url.search}`, request)
      : request;
    const token = await accessTokenProvider?.();
    if (token) target.headers.set("Authorization", `Bearer ${token}`);
    return target;
  },
});

export function setRegistryAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  accessTokenProvider = provider;
}
