import { describe, expect, it } from "vitest";
import { systemEnvironmentTargets } from "./systemEnvironmentTargets";

describe("systemEnvironmentTargets", () => {
  it("lists at most three configured targets for the selected System", () => {
    expect(
      systemEnvironmentTargets(
        [
          {
            id: "production",
            name: " Production ",
            prompt: "Open app",
            systemId: "web",
          },
          {
            id: "staging",
            name: "Staging",
            prompt: "Open app",
            systemId: "web",
          },
          {
            id: "preview",
            name: "Preview",
            prompt: "Open app",
            systemId: "web",
          },
          {
            id: "sandbox",
            name: "Sandbox",
            prompt: "Open app",
            systemId: "web",
          },
          { id: "other", name: "Other", prompt: "Open app", systemId: "other" },
        ],
        "web",
      ),
    ).toEqual(["Production", "Staging", "Preview"]);
  });

  it("excludes incomplete and duplicate target names", () => {
    expect(
      systemEnvironmentTargets(
        [
          { id: "one", name: "Staging", prompt: "Open app", systemId: "web" },
          { id: "two", name: " Staging ", prompt: "Open app", systemId: "web" },
          { id: "three", name: "", prompt: "Open app", systemId: "web" },
          { id: "four", name: "Preview", prompt: "", systemId: "web" },
        ],
        "web",
      ),
    ).toEqual(["Staging"]);
  });
});
