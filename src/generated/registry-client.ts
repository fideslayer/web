import createClient from "openapi-fetch";
import type { paths } from "./registry";
import {
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry-access";

type AccessTokenProvider = () => Promise<string | null>;

// Absolute origin: openapi-fetch cannot build relative requests outside the browser.
export const registryClient = createClient<paths>({
  baseUrl: globalThis.location?.origin ?? "http://localhost",
  // Resolve fetch per call, so a replaced global fetch (tests, polyfills) is honored.
  fetch: (request) => globalThis.fetch(request),
});

// Each request goes to the active workspace registry with its scoped token.
registryClient.use({
  async onRequest({ request }) {
    const { baseUrl, token } = await getRegistryAccess();
    const url = new URL(request.url);
    const target = new Request(
      `${baseUrl}${url.pathname}${url.search}`,
      request,
    );
    target.headers.set("Authorization", `Bearer ${token}`);
    return target;
  },
});

export function setRegistryAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  setRegistryUserTokenProvider(provider);
}
