import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("ProfileMenu language control", () => {
  it("exposes every supported locale as a checked menu choice", async () => {
    const profileMenu = await readFile(
      new URL("./ProfileMenu.tsx", import.meta.url),
      "utf8",
    );

    expect(profileMenu).toContain("<Menu.Sub");
    expect(profileMenu).toContain("rightSection={");
    expect(profileMenu).toContain("onClick={() => setLocale(value)}");
    expect(profileMenu).toContain('value: "en"');
    expect(profileMenu).toContain('value: "es"');
    expect(profileMenu).toContain('value: "he"');
    expect(profileMenu).toContain('value: "hi"');
  });
});
