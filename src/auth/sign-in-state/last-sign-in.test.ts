import { describe, expect, it } from "vitest";
import { LOCAL_STORAGE_KEYS } from "../../local-storage/localStorageKeys";
import {
  chooseSignInState,
  readLastSignIn,
  recordSuccessfulSignIn,
} from "./last-sign-in";

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => void values.delete(key),
    clear: () => values.clear(),
    key: () => null,
    get length() {
      return values.size;
    },
  };
}

describe("chooseSignInState", () => {
  it("shows the first-visit state when nothing is stored", () => {
    expect(chooseSignInState(null)).toEqual({ kind: "first-visit" });
  });

  it("shows welcome back with the last email when a method is stored", () => {
    expect(
      chooseSignInState({ method: "email", email: "dev@acme.dev" }),
    ).toEqual({ kind: "welcome-back", method: "email", email: "dev@acme.dev" });
  });
});

describe("recordSuccessfulSignIn", () => {
  it("saves nothing when the sign-in did not succeed", () => {
    const storage = memoryStorage();
    recordSuccessfulSignIn(
      { succeeded: false, method: "email", email: "dev@acme.dev" },
      storage,
    );
    expect(storage.getItem(LOCAL_STORAGE_KEYS.lastSignIn)).toBeNull();
    expect(readLastSignIn(storage)).toBeNull();
  });

  it("saves the method and the email after a successful sign-in", () => {
    const storage = memoryStorage();
    recordSuccessfulSignIn(
      { succeeded: true, method: "email", email: "dev@acme.dev" },
      storage,
    );
    expect(readLastSignIn(storage)).toEqual({
      method: "email",
      email: "dev@acme.dev",
    });
  });

  it("ignores stored values that do not match the schema", () => {
    const storage = memoryStorage();
    storage.setItem(LOCAL_STORAGE_KEYS.lastSignIn, '{"method":"fax"}');
    expect(readLastSignIn(storage)).toBeNull();
    storage.setItem(LOCAL_STORAGE_KEYS.lastSignIn, "not json");
    expect(readLastSignIn(storage)).toBeNull();
  });
});
