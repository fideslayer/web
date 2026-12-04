import { describe, expect, it } from "vitest";
import {
  selectSystem,
  systemNavigationReducer,
  systemSelectionCleared,
} from "./system-navigation-slice";

describe("system navigation selection", () => {
  it("selects a system and clears it when the workspace changes", () => {
    const selected = systemNavigationReducer(
      undefined,
      selectSystem("system-123"),
    );

    expect(selected.selectedSystemId).toBe("system-123");
    expect(systemNavigationReducer(selected, systemSelectionCleared())).toEqual(
      { selectedSystemId: null },
    );
  });

  it("allows explicit clearing when returning to the system dashboard", () => {
    expect(
      systemNavigationReducer(
        { selectedSystemId: "system-123" },
        selectSystem(null),
      ),
    ).toEqual({ selectedSystemId: null });
  });
});
