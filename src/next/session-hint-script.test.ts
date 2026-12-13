import { afterEach, describe, expect, it, vi } from "vitest";
import { SESSION_HINT_SCRIPT } from "./session-hint-script";

const AUTH0_KEY =
  "@@auth0spajs@@::test-client::https://api.example.test::openid profile email";

function run({
  keys = [],
  language,
  navigatorLanguage = "en-US",
  pathname = "/",
}: {
  keys?: string[];
  language?: string;
  navigatorLanguage?: string;
  pathname?: string;
}) {
  const add = vi.fn();
  const storage: Record<string, unknown> = {
    getItem: (key: string) =>
      key === "fideslayer:web:language" ? (language ?? null) : null,
  };
  for (const key of keys) storage[key] = "value";
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("document", { documentElement: { classList: { add } } });
  vi.stubGlobal("location", { pathname });
  vi.stubGlobal("navigator", { language: navigatorLanguage });
  new Function(SESSION_HINT_SCRIPT)();
  return add;
}

describe("SESSION_HINT_SCRIPT", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the card for a signed-out English visitor on /", () => {
    expect(run({})).not.toHaveBeenCalledWith("fl-hide-card");
  });

  it("hides the card when an Auth0 session cache key exists", () => {
    expect(run({ keys: [AUTH0_KEY] })).toHaveBeenCalledWith("fl-hide-card");
  });

  it("hides the card when the stored locale is not English", () => {
    expect(run({ language: "he" })).toHaveBeenCalledWith("fl-hide-card");
  });

  it("keeps the failure for the OTel span when the hint throws", () => {
    const add = vi.fn();
    const win: Record<string, unknown> = {};
    vi.spyOn(console, "warn").mockImplementation(vi.fn());
    vi.stubGlobal("window", win);
    vi.stubGlobal("localStorage", null);
    vi.stubGlobal("document", { documentElement: { classList: { add } } });
    vi.stubGlobal("location", { pathname: "/" });
    vi.stubGlobal("navigator", { language: "en-US" });
    new Function(SESSION_HINT_SCRIPT)();
    expect(add).toHaveBeenCalledWith("fl-hide-card");
    expect(win.__flHintError).toBeInstanceOf(TypeError);
  });

  it("hides the card outside the / route", () => {
    expect(run({ pathname: "/auth/callback" })).toHaveBeenCalledWith(
      "fl-hide-card",
    );
  });
});
