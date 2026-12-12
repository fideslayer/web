import { statSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("workspace-name System Run routes", () => {
  it("serves the complete System Run journey from named Workspace URLs", () => {
    const root = new URL("../../../", import.meta.url);
    const topFile = (path: string) => statSync(new URL(path, root));

    expect(() =>
      topFile(
        "app/workspace/[workspaceName]/systems/[systemId]/runs/page.next.tsx",
      ),
    ).not.toThrow();
    expect(() =>
      topFile(
        "app/workspace/[workspaceName]/systems/[systemId]/runs/history/page.next.tsx",
      ),
    ).not.toThrow();
    expect(() =>
      topFile(
        "app/workspace/[workspaceName]/systems/[systemId]/runs/new/page.next.tsx",
      ),
    ).not.toThrow();
    expect(() =>
      topFile(
        "app/workspace/[workspaceName]/systems/[systemId]/runs/[runId]/page.next.tsx",
      ),
    ).not.toThrow();
  });
});
