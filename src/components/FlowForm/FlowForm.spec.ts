import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("FlowForm Report recovery", () => {
  it("keeps unavailable System Reports visible and retryable", async () => {
    const form = await readFile(
      new URL("./FlowForm.tsx", import.meta.url),
      "utf8",
    );

    expect(form).toContain("isLoading={systemReportsQuery.isPending}");
    expect(form).toContain("isUnavailable={systemReportsQuery.isError}");
    expect(form).toContain("onRetry={() => void systemReportsQuery.refetch()}");
  });
});
