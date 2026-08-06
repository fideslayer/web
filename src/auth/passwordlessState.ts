type PendingPasswordlessState = {
  email: string;
  codeSent: boolean;
};

const PENDING_PASSWORDLESS_STATE_KEY = "fideslayer.passwordless.pending";

export function readPendingPasswordlessState(): PendingPasswordlessState | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_PASSWORDLESS_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingPasswordlessState>;
    if (typeof parsed.email !== "string" || parsed.codeSent !== true) return null;
    return { email: parsed.email, codeSent: true };
  } catch {
    return null;
  }
}

export function savePendingPasswordlessState(state: PendingPasswordlessState) {
  window.sessionStorage.setItem(PENDING_PASSWORDLESS_STATE_KEY, JSON.stringify(state));
}

export function clearPendingPasswordlessState() {
  window.sessionStorage.removeItem(PENDING_PASSWORDLESS_STATE_KEY);
}
