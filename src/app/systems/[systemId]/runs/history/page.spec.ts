import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemRunHistoryPage controls", () => {
  it("uses the Mantine filter composition instead of raw form controls", async () => {
    const [
      exporter,
      page,
      content,
      filters,
      pagination,
      resetButton,
      resultControls,
    ] = await Promise.all([
      readFile(
        new URL("./share-export/runHistoryExport.ts", import.meta.url),
        "utf8",
      ),
      readFile(new URL("./page.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("./SystemRunHistoryContent.tsx", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("./filters/RunHistoryFilters.tsx", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("./pagination/HistoryPager.tsx", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("./filters/RunHistoryResetButton.tsx", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("./pagination/RunHistoryResultControls.tsx", import.meta.url),
        "utf8",
      ),
    ]);

    expect(page).toContain("<SystemRunHistoryContent");
    expect(content).toContain("<RunHistoryFilters");
    expect(content).toContain("<HistoryPager");
    expect(content).toContain("<RunHistoryResultControls");
    expect(content).toContain("paginateRunHistory");
    expect(exporter).toContain("escapeCsvValue");
    expect(exporter).toContain("URL.revokeObjectURL");
    expect(resultControls).toContain("downloadRunHistoryCsv(runs, flows)");
    expect(pagination).toContain("getControlProps");
    expect(page).toContain("useSearchParams");
    expect(page).toContain("serializeSystemRunHistoryFilters");
    expect(page).toContain("useRunHistoryReturnTo");
    expect(page).toContain("returnTo={returnTo}");
    expect(content).toContain("AttentionRunHistoryNotice");
    expect(content).toContain("attentionOnly={filters.attentionOnly}");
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
    const [page, resourceState] = await Promise.all([
      readFile(new URL("./page.tsx", import.meta.url), "utf8"),
      readFile(
        new URL(
          "./resource-state/SystemRunHistoryResourceState.tsx",
          import.meta.url,
        ),
        "utf8",
      ),
    ]);

    expect(page).toContain("<SystemRunHistoryResourceState");
    expect(page).toContain('resourceState === "ready"');
    expect(page).toContain("flowsQuery.refetch()");
    expect(page).toContain("runsQuery.refetch()");
    expect(resourceState).toContain("<Alert");
    expect(resourceState).toContain('role="alert"');
    expect(resourceState).toContain('t("ui.system.runHistoryRetry")');
  });

  it("offers a recovery path for filtered and first-run history", async () => {
    const [page, content, emptyState, recoveryPaths] = await Promise.all([
      readFile(new URL("./page.tsx", import.meta.url), "utf8"),
      readFile(
        new URL("./SystemRunHistoryContent.tsx", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("./entries/RunHistoryEmptyState.tsx", import.meta.url),
        "utf8",
      ),
      readFile(
        new URL("./runHistoryRecoveryPaths.ts", import.meta.url),
        "utf8",
      ),
    ]);

    expect(page).toContain("<SystemRunHistoryContent");
    expect(content).toContain("<RunHistoryEmptyState");
    expect(content).toContain("hasRecordedRuns={systemRuns.length > 0}");
    expect(page).toContain("replaceSearchParameters({})");
    expect(page).toContain("useNewSystemFlowPathForRunHistory");
    expect(recoveryPaths).toContain(
      "newSystemFlowPath(workspaceName, workspaceId, systemId)",
    );
    expect(emptyState).toContain('t("ui.system.runHistoryEmpty")');
    expect(emptyState).toContain('t("ui.system.runHistoryNoMatches")');
    expect(emptyState).toContain('t("ui.system.runHistoryStartRun")');
    expect(emptyState).toContain('t("ui.system.flowsWorkspaceRequired")');
  });
});
