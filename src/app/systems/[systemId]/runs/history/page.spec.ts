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
    expect(page).toContain("useRunHistoryReturnTo");
    expect(page).toContain("returnTo={returnTo}");
    expect(page).toContain("AttentionRunHistoryNotice");
    expect(page).toContain("attentionOnly={filters.attentionOnly}");
    expect(filters).toContain('from "@mantine/core"');
    expect(filters).toContain("<Checkbox");
    expect(filters).toContain('t("ui.system.filterAttentionRequired")');
    expect(filters).toContain("attentionOnly: event.currentTarget.checked");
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

  it("offers a recovery path for filtered and first-run history", async () => {
    const [page, emptyState, recoveryPaths] = await Promise.all([
      readFile(new URL("./page.tsx", import.meta.url), "utf8"),
      readFile(new URL("./RunHistoryEmptyState.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("./runHistoryRecoveryPaths.ts", import.meta.url),
        "utf8",
      ),
    ]);

    expect(page).toContain("<RunHistoryEmptyState");
    expect(page).toContain("hasRecordedRuns={systemRuns.length > 0}");
    expect(page).toContain("setSearchParameters({}, { replace: true })");
    expect(page).toContain("useNewSystemFlowPathForRunHistory");
    expect(recoveryPaths).toContain(
      "APP_PATHS.newSystemFlow(workspaceId, systemId)",
    );
    expect(emptyState).toContain('t("ui.system.runHistoryEmpty")');
    expect(emptyState).toContain('t("ui.system.runHistoryNoMatches")');
    expect(emptyState).toContain('t("ui.system.runHistoryStartRun")');
    expect(emptyState).toContain('t("ui.system.flowsWorkspaceRequired")');
  });
});
