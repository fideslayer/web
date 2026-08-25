import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemRunHistoryPage controls", () => {
  it("uses the Mantine filter composition instead of raw form controls", async () => {
    const [page, filters] = await Promise.all([
      readFile(new URL("./page.tsx", import.meta.url), "utf8"),
      readFile(new URL("./RunHistoryFilters.tsx", import.meta.url), "utf8"),
    ]);

    expect(page).toContain("<RunHistoryFilters");
    expect(page).toContain("useSearchParams");
    expect(page).toContain("serializeSystemRunHistoryFilters");
    expect(filters).toContain('from "@mantine/core"');
    expect(filters).toContain("<TextInput");
    expect(filters).toContain("<Select");
    expect(filters).toContain("<Button");
    expect(filters).not.toMatch(/<(?:input|select|option|label)\b/);
  });
});
