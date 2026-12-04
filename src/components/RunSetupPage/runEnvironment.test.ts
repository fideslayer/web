import { describe, expect, it } from "vitest";
import {
  environmentsForSystem,
  selectedEnvironmentReference,
} from "./runEnvironment";

const shared = { id: "staging", name: "staging", prompt: "Shared staging." };
const own = {
  id: "own-staging",
  name: "staging",
  prompt: "Own staging.",
  systemId: "system-123",
};

describe("environmentsForSystem", () => {
  it("uses the System's own list when it has one", () => {
    expect(environmentsForSystem([shared, own], "system-123")).toEqual([own]);
  });

  it("falls back to the shared list when the System has no own list", () => {
    expect(environmentsForSystem([shared, own], "system-456")).toEqual([
      shared,
    ]);
  });
});

describe("selectedEnvironmentReference", () => {
  it("sends the Run's System with the key resolved for that System", () => {
    expect(
      selectedEnvironmentReference(
        { selectedEnvironment: "own-staging", environments: [shared, own] },
        "system-123",
      ),
    ).toEqual({ key: "staging", system_id: "system-123" });
  });

  it("sends the Run's System when the key comes from the shared list", () => {
    expect(
      selectedEnvironmentReference(
        { selectedEnvironment: "staging", environments: [shared, own] },
        "system-456",
      ),
    ).toEqual({ key: "staging", system_id: "system-456" });
  });

  it("returns null without a Run System", () => {
    expect(
      selectedEnvironmentReference(
        { selectedEnvironment: "staging", environments: [shared] },
        undefined,
      ),
    ).toBeNull();
  });
});
