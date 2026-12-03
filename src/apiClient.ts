import { translate } from "./i18n";
type AccessTokenProvider = () => Promise<string | null>;

const apiBaseUrl =
  (typeof window !== "undefined" &&
    (window as Window & { __API_BASE_URL__?: string }).__API_BASE_URL__) ||
  "";
const apiPathPrefix = "/api/v1";

let accessTokenProvider: AccessTokenProvider | null = null;

export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  accessTokenProvider = provider;
}

export async function requestApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = await accessTokenProvider?.();
  const response = await fetch(`${apiBaseUrl}${apiPathPrefix}${path}`, {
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
  if (!body)
    return translate("app.api.requestFailed", { status: String(status) });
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
