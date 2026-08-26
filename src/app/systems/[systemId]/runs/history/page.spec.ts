import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemRunHistoryPage controls", () => {
  it("uses the Mantine filter composition instead of raw form controls", async () => {
    const [exporter, page, filters, pagination, resetButton, resultControls] =
      await Promise.all([
        readFile(new URL("./runHistoryExport.ts", import.meta.url), "utf8"),
        readFile(new URL("./page.tsx", import.meta.url), "utf8"),
        readFile(new URL("./RunHistoryFilters.tsx", import.meta.url), "utf8"),
        readFile(new URL("./HistoryPager.tsx", import.meta.url), "utf8"),
        readFile(
          new URL("./RunHistoryResetButton.tsx", import.meta.url),
          "utf8",
        ),
        readFile(
          new URL("./RunHistoryResultControls.tsx", import.meta.url),
          "utf8",
        ),
      ]);

    expect(page).toContain("<RunHistoryFilters");
    expect(page).toContain("<HistoryPager");
    expect(page).toContain("<RunHistoryResultControls");
    expect(page).toContain("paginateRunHistory");
    expect(exporter).toContain("escapeCsvValue");
    expect(exporter).toContain("URL.revokeObjectURL");
    expect(resultControls).toContain("downloadRunHistoryCsv(runs, flows)");
    expect(pagination).toContain("getControlProps");
    expect(page).toContain("useSearchParams");
    expect(page).toContain("serializeSystemRunHistoryFilters");
    expect(filters).toContain('from "@mantine/core"');
    expect(filters).toContain("<TextInput");
    expect(filters).toContain("<Select");
    expect(filters).toContain("<RunHistoryResetButton");
    expect(resetButton).toContain("<Button");
    expect(filters).not.toMatch(/<(?:input|select|option|label)\b/);
  });

  it("retries both history queries from an accessible error alert", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("<Alert");
    expect(page).toContain('role="alert"');
    expect(page).toContain("flowsQuery.refetch()");
    expect(page).toContain("runsQuery.refetch()");
    expect(page).toContain('t("ui.system.runHistoryRetry")');
  });
});
