import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("ChangeCoverageBoard composition", () => {
  it("uses Mantine components and does not reintroduce shared coverage-row selectors", async () => {
    const [board, row, summary, styles] = await Promise.all([
      readFile(new URL("./ChangeCoverageBoard.tsx", import.meta.url), "utf8"),
      readFile(new URL("./ChangeCoverageRowItem.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("./summary/ReleaseCoverageSummary.tsx", import.meta.url),
        "utf8",
      ),
      readFile(new URL("./change-coverage.css", import.meta.url), "utf8"),
    ]);

    expect(board).toContain('from "@mantine/core"');
    expect(row).toContain('from "@mantine/core"');
    expect(row).toContain("<Paper");
    expect(row).toContain("<SimpleGrid");
    expect(row).toContain("<Badge");
    expect(row).toContain("<Button");
    expect(summary).toContain("<Badge");
    expect(styles).not.toMatch(/(?<!-)\.coverage-row\b/);
  });
});
