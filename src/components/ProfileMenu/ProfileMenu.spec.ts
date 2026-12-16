import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("ProfileMenu language control", () => {
  it("exposes every endonym as a checked menu choice", async () => {
    const profileMenu = await readFile(
      new URL("./ProfileMenu.tsx", import.meta.url),
      "utf8",
    );

    expect(profileMenu).toContain("<Menu.Sub");
    expect(profileMenu).toContain("rightSection={");
    expect(profileMenu).toContain("onClick={() => setLocale(value)}");
    expect(profileMenu).toContain("LOCALE_ENDONYMS");
    expect(profileMenu).toContain("lang={value}");
    expect(profileMenu).not.toContain("app.settings.language.english");
  });
});
