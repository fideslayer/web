import { describe, expect, it } from "vitest";
import { selectedEnvironmentReference } from "./runEnvironment";

describe("selectedEnvironmentReference", () => {
  it("uses the selected Environment key with its owning System", () => {
    expect(
      selectedEnvironmentReference(
        {
          selectedEnvironment: "staging",
          environments: [
            {
              id: "staging",
              name: "staging",
              prompt: "Use https://staging.example.test.",
              systemId: "system-123",
            },
          ],
        },
        "other-system",
      ),
    ).toEqual({ key: "staging", system_id: "system-123" });
  });

  it("uses the Flow System only when an Environment omits it", () => {
    expect(
      selectedEnvironmentReference(
        {
          selectedEnvironment: "staging",
          environments: [
            {
              id: "staging",
              name: "staging",
              prompt: "Use https://staging.example.test.",
            },
          ],
        },
        "system-123",
      ),
    ).toEqual({ key: "staging", system_id: "system-123" });
  });
});
