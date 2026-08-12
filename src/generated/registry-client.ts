import { cast } from "../type-assertions";
import createClient from "openapi-fetch";
import type { paths } from "./registry";

type AccessTokenProvider = () => Promise<string | null>;

const apiBaseUrl =
  (typeof window !== "undefined" &&
    cast<Window & { __API_BASE_URL__?: string }>(window).__API_BASE_URL__) ||
  "";

let accessTokenProvider: AccessTokenProvider | null = null;

export const registryClient = createClient<paths>({ baseUrl: apiBaseUrl });

registryClient.use({
  async onRequest({ request }) {
    const token = await accessTokenProvider?.();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
  },
});

export function setRegistryAccessTokenProvider(
  provider: AccessTokenProvider | null,
) {
  accessTokenProvider = provider;
}
