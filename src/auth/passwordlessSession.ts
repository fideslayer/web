export type PasswordlessSession = {
  accessToken: string;
  email?: string;
  name?: string;
  expiresAt?: number;
};

type StoredPasswordlessSession = PasswordlessSession & {
  expiresAt: number;
};

const PASSWORDLESS_SESSION_KEY = "fideslayer.passwordless.session";
const DEFAULT_SESSION_TTL_MS = 60 * 60 * 1000;

export function readPasswordlessSession(): PasswordlessSession | null {
  try {
    const raw = window.sessionStorage.getItem(PASSWORDLESS_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredPasswordlessSession>;
    if (
      typeof parsed.accessToken !== "string" ||
      !parsed.accessToken ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= Date.now()
    ) {
      clearPasswordlessSession();
      return null;
    }
    return {
      accessToken: parsed.accessToken,
      email: parsed.email,
      name: parsed.name,
    };
  } catch {
    clearPasswordlessSession();
    return null;
  }
}

export function savePasswordlessSession(session: PasswordlessSession) {
  const expiresAt = session.expiresAt ?? Date.now() + DEFAULT_SESSION_TTL_MS;
  window.sessionStorage.setItem(
    PASSWORDLESS_SESSION_KEY,
    JSON.stringify({ ...session, expiresAt }),
  );
}

export function clearPasswordlessSession() {
  window.sessionStorage.removeItem(PASSWORDLESS_SESSION_KEY);
}
