import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

async function read(path: string) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

describe("ProfileMenu language control", () => {
  it("lists every supported locale from the shared options hook", async () => {
    const profileMenu = await read("./ProfileMenu.tsx");
    const options = await read("../LanguageToggle/use-language-options.ts");

    expect(profileMenu).toContain("useLanguageOptions(locale)");
    expect(profileMenu).toContain("languageOptions.map(");
    expect(options).toContain("LOCALES.map(");
    expect(profileMenu).not.toMatch(/value: "(en|es|he|hi)"/);
  });

  it("sets the chosen locale by code and checks the selected item", async () => {
    const profileMenu = await read("./ProfileMenu.tsx");

    expect(profileMenu).toContain("<Menu.Sub");
    expect(profileMenu).toContain("onClick={() => setLocale(option.code)}");
    expect(profileMenu).toContain("option.code === locale");
    expect(profileMenu).toContain("<Check aria-hidden");
  });

  it("shows the current endonym on the submenu trigger", async () => {
    const profileMenu = await read("./ProfileMenu.tsx");

    expect(profileMenu).toContain("rightSection={");
    expect(profileMenu).toContain("currentLanguage.nativeName");
  });

  it("prefetches a locale on hover and focus", async () => {
    const profileMenu = await read("./ProfileMenu.tsx");

    expect(profileMenu).toContain(
      "onMouseEnter={() => void loadMessages(option.code)}",
    );
    expect(profileMenu).toContain(
      "onFocus={() => void loadMessages(option.code)}",
    );
  });
});
