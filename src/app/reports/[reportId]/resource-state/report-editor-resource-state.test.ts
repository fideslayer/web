import { describe, expect, it } from "vitest";
import { reportEditorResourceState } from "./report-editor-resource-state";

describe("reportEditorResourceState", () => {
  it("keeps the editor loading while the Report query is pending", () => {
    expect(reportEditorResourceState(false, false, true)).toBe("loading");
  });

  it("offers recovery when the Report cannot be loaded", () => {
    expect(reportEditorResourceState(false, true, false)).toBe("unavailable");
  });

  it("treats an absent completed response as unavailable", () => {
    expect(reportEditorResourceState(false, false, false)).toBe("unavailable");
  });

  it("renders the editor when the Report is available", () => {
    expect(reportEditorResourceState(true, false, false)).toBe("ready");
  });
});
