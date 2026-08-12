const API_BASE_URL =
  (typeof window !== "undefined" &&
    (window as Window & { __API_BASE_URL__?: string }).__API_BASE_URL__) ||
  "";
const API_PATH_PREFIX = "/api/v1";
type AccessTokenProvider = () => Promise<string | null>;

let accessTokenProvider: AccessTokenProvider | null = null;
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  accessTokenProvider = provider;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("content-type", "application/json");
  for (const [name, value] of Object.entries(await auth0AuthHeaders())) {
    headers.set(name, value);
  }
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (!response.ok) {
    throw new Error(
      parseApiErrorMessage(await response.text(), response.status),
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function requestApi<T>(path: string, init?: RequestInit) {
  return request<T>(`${API_PATH_PREFIX}${path}`, init);
}

async function auth0AuthHeaders() {
  const token = await accessTokenProvider?.();
  return token ? { Authorization: `Bearer ${token}` } : {};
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
