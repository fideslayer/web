import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = process.argv[2];
assert.ok(baseUrl, "Pass the local Storybook URL");
const output = "src/components/SystemAccessSearch/screenshots";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1000, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 800 },
    });
    const page = await context.newPage();
    await page.goto(
      `${baseUrl}/iframe.html?id=systems-settings-member-search--members&viewMode=story`,
    );
    const search = page.getByRole("searchbox");
    await search.waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await page.screenshot({
      path: `${output}/member-search-${width}.png`,
      animations: "disabled",
    });
    await search.fill("  BOB  ");
    await page.getByText("Showing 1 of 3 teammates").waitFor();
    await page.getByRole("textbox", { name: "Filter by role" }).click();
    await page.getByRole("option", { name: "Viewer", exact: true }).waitFor();
    await page.screenshot({
      path: `${output}/member-role-menu-${width}.png`,
      animations: "disabled",
    });
    await page.getByRole("option", { name: "Viewer", exact: true }).click();
    assert.equal(
      await page.getByRole("button", { name: "Remove access" }).count(),
      1,
    );
    const results = await new AxeBuilder({ page })
      .include("#storybook-root")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(results.violations, []);
    await search.fill("missing");
    await page.getByText("No teammates match these filters.").waitFor();
    await page.screenshot({
      path: `${output}/member-search-empty-${width}.png`,
      animations: "disabled",
    });
    await page.getByRole("button", { name: "Clear member filters" }).click();
    assert.equal(
      await search.evaluate((element) => element === document.activeElement),
      true,
    );
    await page.getByText("Showing 3 of 3 teammates").waitFor();
    console.log(
      JSON.stringify({
        width,
        axeViolations: results.violations.length,
        overflow: false,
        searchAndRoleFilter: "passed",
        clearAndFocus: "passed",
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
