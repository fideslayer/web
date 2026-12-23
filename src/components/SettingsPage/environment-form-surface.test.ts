import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

async function readStyles(path: string): Promise<string> {
  return readFile(new URL(path, import.meta.url), "utf8");
}

describe("environment form surface styles", () => {
  it("keeps the outer card surface ahead of .settings-card regardless of chunk order", async () => {
    const surface = await readStyles("./environment-form-surface.css");

    expect(surface).toMatch(/^\.settings-card\.environment-settings \{/m);
    expect(surface).not.toMatch(/^\.environment-settings \{/m);
  });

  it("gives the ink primary button a hover state that beats Mantine's hover", async () => {
    const surface = await readStyles("./environment-form-surface.css");
    const save = await readStyles(
      "./settings-page-styles/settings-page.part-3.css",
    );

    expect(surface).toMatch(
      /\.environment-settings\s+\.mantine-Button-root:not\(\[data-variant\]\):hover:where\(\s*:not\(:disabled\)\s*\)/,
    );
    expect(save).toMatch(
      /\.environment-save-bar\s+\.mantine-Button-root:not\(\[data-variant="default"\]\):hover:where\(\s*:not\(:disabled\)\s*\)/,
    );
  });

  it("clears Mantine's red hover fill on the subtle Remove button", async () => {
    const surface = await readStyles("./environment-form-surface.css");

    expect(surface).toMatch(
      /\[data-variant="subtle"\] \{\s*background: transparent;/,
    );
    expect(surface).toMatch(
      /\[data-variant="subtle"\]:hover:where\(\s*:not\(:disabled\)\s*\) \{\s*background: transparent;/,
    );
  });

  it("gives the selected environment card a weight change, not only a border colour", async () => {
    const surface = await readStyles("./environment-form-surface.css");

    expect(surface).toMatch(
      /\.mantine-Card-root\.environment-row-selected \{[^}]*box-shadow: inset 0 0 0 var\(--fl-stroke-width-focus\)/s,
    );
  });

  it("draws uninvalid inputs with the Swiss rule colour and keeps the error border", async () => {
    const surface = await readStyles("./environment-form-surface.css");

    expect(surface).toMatch(
      /\.mantine-Input-input:not\(\[aria-invalid="true"\]\) \{[^}]*border-color: var\(--fl-color-rule\)/s,
    );
    expect(surface).not.toMatch(
      /\.mantine-Input-input\[aria-invalid="true"\] \{[^}]*border-color/s,
    );
  });

  it("keeps each save-bar disabled rule next to its base rule", async () => {
    const surface = await readStyles("./environment-form-surface.css");
    const save = await readStyles(
      "./settings-page-styles/settings-page.part-3.css",
    );

    expect(surface).not.toMatch(/\.environment-save-bar\b/);
    expect(save).toMatch(
      /\.environment-save-bar\s+\.mantine-Button-root:not\(\[data-variant="default"\]\):disabled/,
    );
    expect(save).toMatch(
      /\.environment-save-bar \.mantine-Button-root\[data-variant="default"\]:disabled/,
    );
  });
});
