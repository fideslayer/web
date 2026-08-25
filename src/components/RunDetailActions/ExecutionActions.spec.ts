import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("ExecutionActions", () => {
  it("offers a ready Run a remote execution action through the existing API contract", async () => {
    const source = await readFile(
      new URL("ExecutionActions.tsx", import.meta.url),
      "utf8",
    );

    expect(source).toContain('execute("remote")');
    expect(source).toContain("runApi.executeRun(run.id, executionTarget)");
    expect(source).toContain("disabled={executing}");
    expect(source).toContain("loading={executing}");
    expect(source).not.toContain("remoteDisabled");
  });
});
