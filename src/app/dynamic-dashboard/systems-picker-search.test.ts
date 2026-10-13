import { describe, expect, it } from "vitest";
import {
  filterSystemsPicker,
  normalizeSystemsPickerQuery,
} from "./systems-picker-search";

const systems = [
  { id: "alpha", name: "Alpha", workspace_id: "ws-1" },
  { id: "arbol", name: "Árbol", workspace_id: "ws-1" },
] as const;

describe("systems picker search", () => {
  it("trims and matches system names case-insensitively", () => {
    expect(filterSystemsPicker(systems, "  ALPHA ", "en")).toEqual([
      systems[0],
    ]);
  });

  it("uses the active locale when normalizing names and queries", () => {
    expect(normalizeSystemsPickerQuery("  ÁRBOL ", "es")).toBe("árbol");
    expect(filterSystemsPicker(systems, "árBOL", "es")).toEqual([systems[1]]);
  });

  it("keeps the original list for whitespace-only searches", () => {
    expect(filterSystemsPicker(systems, " \n ", "en")).toBe(systems);
  });
});
