import { readFile } from "node:fs/promises";
import postcss, { type Root, type Rule } from "postcss";
import { describe, expect, it } from "vitest";

async function parseStyles(path: string): Promise<Root> {
  return postcss.parse(await readFile(new URL(path, import.meta.url), "utf8"));
}

// Wrapped selectors in the CSS match their one-line form.
function normalise(selector: string): string {
  return selector
    .replace(/\s+/g, " ")
    .replace(/\(\s/g, "(")
    .replace(/\s\)/g, ")")
    .trim();
}

function findRule(root: Root, selector: string): Rule | undefined {
  let found: Rule | undefined;
  root.walkRules((rule) => {
    if (normalise(rule.selector) === selector) found = rule;
  });
  return found;
}

function valueOf(rule: Rule | undefined, prop: string): string | undefined {
  let value: string | undefined;
  rule?.walkDecls(prop, (decl) => {
    value = decl.value;
  });
  return value;
}

describe("environment form surface styles", () => {
  it("keeps the outer card surface ahead of .settings-card regardless of chunk order", async () => {
    const surface = await parseStyles("./environment-form-surface.css");

    expect(
      findRule(surface, ".settings-card.environment-settings"),
    ).toBeDefined();
    expect(findRule(surface, ".environment-settings")).toBeUndefined();
  });

  it("gives the ink primary button a hover state that beats Mantine's hover", async () => {
    const surface = await parseStyles("./environment-form-surface.css");
    const save = await parseStyles(
      "./settings-page-styles/settings-page.part-3.css",
    );

    expect(
      findRule(
        surface,
        ".environment-settings .mantine-Button-root:not([data-variant]):hover:where(:not(:disabled))",
      ),
    ).toBeDefined();
    expect(
      findRule(
        save,
        '.environment-save-bar .mantine-Button-root:not([data-variant="default"]):hover:where(:not(:disabled))',
      ),
    ).toBeDefined();
  });

  it("clears Mantine's red hover fill on the subtle Remove button", async () => {
    const surface = await parseStyles("./environment-form-surface.css");

    expect(
      valueOf(
        findRule(
          surface,
          '.environment-settings .mantine-Button-root[data-variant="subtle"]',
        ),
        "background",
      ),
    ).toBe("transparent");
    expect(
      valueOf(
        findRule(
          surface,
          '.environment-settings .mantine-Button-root[data-variant="subtle"]:hover:where(:not(:disabled))',
        ),
        "background",
      ),
    ).toBe("transparent");
  });

  it("gives the selected environment card a weight change, not only a border colour", async () => {
    const surface = await parseStyles("./environment-form-surface.css");

    expect(
      valueOf(
        findRule(
          surface,
          ".environment-settings .mantine-Card-root.environment-row-selected",
        ),
        "box-shadow",
      ),
    ).toContain("inset 0 0 0 var(--fl-stroke-width-focus)");
  });

  it("draws uninvalid inputs with the muted token and keeps the error border", async () => {
    const surface = await parseStyles("./environment-form-surface.css");

    expect(
      valueOf(
        findRule(
          surface,
          '.environment-settings .mantine-Input-input:not([aria-invalid="true"])',
        ),
        "border-color",
      ),
    ).toBe("var(--fl-color-muted)");
    const invalid = findRule(
      surface,
      '.environment-settings .mantine-Input-input[aria-invalid="true"]',
    );
    expect(invalid).toBeDefined();
    expect(valueOf(invalid, "border-color")).toBeUndefined();
  });

  it("keeps each save-bar disabled rule next to its base rule", async () => {
    const surface = await parseStyles("./environment-form-surface.css");
    const save = await parseStyles(
      "./settings-page-styles/settings-page.part-3.css",
    );

    let saveBarInSurface = false;
    surface.walkRules((rule) => {
      if (rule.selector.includes(".environment-save-bar"))
        saveBarInSurface = true;
    });
    expect(saveBarInSurface).toBe(false);
    expect(
      findRule(
        save,
        '.environment-save-bar .mantine-Button-root:not([data-variant="default"]):disabled',
      ),
    ).toBeDefined();
    expect(
      findRule(
        save,
        '.environment-save-bar .mantine-Button-root[data-variant="default"]:disabled',
      ),
    ).toBeDefined();
  });
});
