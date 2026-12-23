import { z } from "zod";
import { LOCAL_STORAGE_KEYS } from "../../local-storage/localStorageKeys";

export type SignInMethod = "email" | "github" | "google";

const lastSignInSchema = z.object({
  method: z.enum(["email", "github", "google"]),
  email: z.string().optional(),
});

export type LastSignIn = z.infer<typeof lastSignInSchema>;

export type SignInState =
  | { kind: "first-visit" }
  | { kind: "welcome-back"; method: SignInMethod; email: string };

function browserStorage(): Storage | undefined {
  return globalThis.window === undefined ? undefined : globalThis.localStorage;
}

export function readLastSignIn(
  storage: Storage | undefined = browserStorage(),
): LastSignIn | null {
  const raw = storage?.getItem(LOCAL_STORAGE_KEYS.lastSignIn);
  if (!raw) return null;
  return parseLastSignIn(raw);
}

function parseLastSignIn(raw: string): LastSignIn | null {
  try {
    const parsed = lastSignInSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

// Saves only after a completed sign-in. A submitted form does not count.
export function recordSuccessfulSignIn(
  outcome: { succeeded: boolean; method: SignInMethod; email?: string },
  storage: Storage | undefined = browserStorage(),
) {
  if (!outcome.succeeded || !storage) return;
  const saved: LastSignIn = { method: outcome.method };
  if (outcome.method === "email" && outcome.email) saved.email = outcome.email;
  storage.setItem(LOCAL_STORAGE_KEYS.lastSignIn, JSON.stringify(saved));
}

export function chooseSignInState(last: LastSignIn | null): SignInState {
  if (!last) return { kind: "first-visit" };
  return { kind: "welcome-back", method: last.method, email: last.email ?? "" };
}
