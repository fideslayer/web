import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = process.argv[2];
assert.ok(baseUrl, "Pass the local Storybook URL");
const output = "src/components/SystemAccessMembers/screenshots";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1000, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 700 },
    });
    const page = await context.newPage();
    await page.goto(
      `${baseUrl}/iframe.html?id=systems-settings-find-teammates--default&viewMode=story`,
    );
    const search = page.getByRole("searchbox", { name: "Search teammates" });
    await search.waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.match(await page.getByRole("status").innerText(), /Showing 3 of 3/);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(overflow, false, `Page overflows at ${width}px`);
    const results = await new AxeBuilder({ page })
      .include("#storybook-root")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(results.violations, []);
    await page.screenshot({
      path: `${output}/${width === 1000 ? "default" : "mobile"}.png`,
      animations: "disabled",
    });
    await search.fill("  AUTH0  ");
    await page
      .getByRole("combobox", { name: "Filter by role" })
      .selectOption("viewer");
    assert.match(await page.getByRole("status").innerText(), /Showing 1 of 3/);
    assert.equal(
      await page.getByRole("button", { name: "Remove access" }).count(),
      1,
    );
    await page.screenshot({
      path: `${output}/filtered-${width}.png`,
      animations: "disabled",
    });
    await search.fill("no-such-teammate");
    assert.match(
      await page.getByRole("status").innerText(),
      /No teammates match/,
    );
    await page.screenshot({
      path: `${output}/no-matches-${width}.png`,
      animations: "disabled",
    });
    await page.getByRole("button", { name: "Clear filters" }).click();
    assert.equal(
      await search.evaluate((element) => element === document.activeElement),
      true,
    );
    assert.match(await page.getByRole("status").innerText(), /Showing 3 of 3/);
    console.log(
      JSON.stringify({
        width,
        overflow,
        axeViolations: 0,
        filtering: "passed",
        resetFocus: "passed",
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
