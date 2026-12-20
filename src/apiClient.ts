import {
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "./registry/registry-access";

type AccessTokenProvider = () => Promise<string | null>;

const apiPathPrefix = "/api/v1";

// The user's sign-in token. It only mints registry tokens; registry calls never send it.
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  setRegistryUserTokenProvider(provider);
}

export async function requestApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const { baseUrl, token } = await getRegistryAccess();
  const response = await fetch(`${baseUrl}${apiPathPrefix}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(
      parseApiErrorMessage(await response.text(), response.status),
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function parseApiErrorMessage(body: string, status: number) {
  if (!body) return `API request failed: HTTP ${status}`;
  try {
    const parsed = JSON.parse(body) as { error?: unknown };
    if (typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error.replace(/^bad request: /, "");
    }
  } catch {
    return body;
  }
  return body;
}
