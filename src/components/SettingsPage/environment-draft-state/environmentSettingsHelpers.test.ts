import { describe, expect, it } from "vitest";
import { validateEnvironmentPromptDrafts } from "./environmentSettingsHelpers";

const draft = (id: string, name: string, systemId?: string) => ({
  id,
  name,
  prompt: "go test",
  systemId,
});

describe("validateEnvironmentPromptDrafts", () => {
  it("allows one key in a System list and in the shared list", () => {
    expect(
      validateEnvironmentPromptDrafts([
        draft("a", "staging", "system-1"),
        draft("b", "staging"),
      ]),
    ).toEqual([]);
  });

  it("rejects a key twice in the same list", () => {
    expect(
      validateEnvironmentPromptDrafts([
        draft("a", "staging"),
        draft("b", "staging"),
      ]),
    ).toEqual(["Environment name staging is duplicated."]);
  });
});
