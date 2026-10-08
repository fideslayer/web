import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

// Run against `pnpm build-storybook` served locally; no live mutations occur.
const baseUrl = process.argv[2];
assert.ok(baseUrl, "Pass the local Storybook URL");
const output = "src/components/SystemAccessRemoval/screenshots";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1000, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 700 },
    });
    const page = await context.newPage();
    await page.goto(
      `${baseUrl}/iframe.html?id=systems-settings-remove-member-access--long-member-identifier&viewMode=story`,
    );
    const dialog = page.getByRole("dialog", {
      name: "Remove teammate access?",
    });
    await dialog.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const cancel = dialog.getByRole("button", { name: "Cancel" });
    await cancel.focus();
    await page.keyboard.press("Tab");
    assert.equal(
      await dialog
        .getByRole("button", { name: "Remove access" })
        .evaluate((element) => element === document.activeElement),
      true,
    );
    await page.keyboard.press("Tab");
    assert.equal(
      await cancel.evaluate((element) => element === document.activeElement),
      true,
    );
    const overflow = await dialog.evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    );
    assert.equal(overflow, false, `Dialog overflows at ${width}px`);
    const results = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      results.violations,
      [],
      `Accessibility violations at ${width}px`,
    );
    await page.screenshot({
      path: `${output}/${width === 1000 ? "long-member-identifier" : "remove-member-mobile"}.png`,
      animations: "disabled",
    });
    console.log(
      JSON.stringify({
        width,
        keyboardTrap: "passed",
        overflow: false,
        axeViolations: results.violations.length,
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
