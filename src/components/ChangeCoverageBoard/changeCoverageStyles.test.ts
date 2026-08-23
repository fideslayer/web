import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("ChangeCoverageBoard styles", () => {
  it("namespaces coverage-row selectors away from release-review rows", async () => {
    const [board, row, styles] = await Promise.all([
      readFile(new URL("./ChangeCoverageBoard.tsx", import.meta.url), "utf8"),
      readFile(new URL("./ChangeCoverageRowItem.tsx", import.meta.url), "utf8"),
      readFile(new URL("./change-coverage.css", import.meta.url), "utf8"),
    ]);

    expect(board).toContain('className="change-coverage-board"');
    expect(row).toContain("change-coverage-row");
    expect(styles).toContain(".change-coverage-row");
    expect(styles).not.toMatch(/(?<!-)\.coverage-row\b/);
  });
});
