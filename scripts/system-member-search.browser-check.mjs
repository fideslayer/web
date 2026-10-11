import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

// Pass a locally served Storybook build; this fixture never mutates live access.
const baseUrl = process.argv[2];
assert.ok(baseUrl, "Pass the local Storybook URL");
const output = "src/components/SystemAccessMemberList/screenshots";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1000, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 700 },
    });
    const page = await context.newPage();
    await page.goto(
      `${baseUrl}/iframe.html?id=systems-settings-member-search--members&viewMode=story`,
    );
    const search = page.getByRole("searchbox", { name: "Search teammates" });
    await search.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const suffix = width === 1000 ? "desktop" : "mobile";
    for (const [state, query, result] of [
      ["all", "", "Showing 2 of 2 teammates"],
      ["filtered", "  LONG-MEMBER  ", "Showing 1 of 2 teammates"],
      ["empty", "missing", "No teammates match this search."],
    ]) {
      await search.fill(query);
      await page.getByRole("status").filter({ hasText: result }).waitFor();
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      const audit = await new AxeBuilder({ page })
        .include("#storybook-root")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(audit.violations, []);
      await page.screenshot({
        path: `${output}/${state}-${suffix}.png`,
        animations: "disabled",
      });
    }
    await page.getByRole("button", { name: "Clear teammate search" }).focus();
    await page.keyboard.press("Enter");
    assert.equal(await search.inputValue(), "");
    assert.equal(
      await search.evaluate((element) => element === document.activeElement),
      true,
    );
    assert.equal(
      await page.getByRole("button", { name: "Remove access" }).count(),
      2,
    );
    console.log(
      JSON.stringify({
        width,
        states: 3,
        axeViolations: 0,
        overflow: false,
        keyboardClear: "passed",
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
