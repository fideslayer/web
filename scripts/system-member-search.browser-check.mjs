import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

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
      `${baseUrl}/iframe.html?id=systems-settings-member-search--members&viewMode=story`,
    );
    const search = page.getByRole("searchbox", {
      name: "Search teammate user IDs",
    });
    await search.waitFor();
    await page.evaluate(() => document.fonts.ready);
    await search.fill(" MORGAN ");
    await page
      .getByText("Showing 1 of 3 teammates.", { exact: true })
      .waitFor();
    await page.getByText("auth0|morgan", { exact: true }).waitFor();
    assert.equal(await page.getByText("auth0|ada", { exact: true }).count(), 0);
    await page.getByRole("button", { name: "Clear filters" }).click();
    assert.equal(
      await search.evaluate((element) => element === document.activeElement),
      true,
    );
    await page.getByRole("textbox", { name: "Filter by role" }).click();
    await page.getByRole("option", { name: "Manager", exact: true }).click();
    await page
      .getByText("Showing 1 of 3 teammates.", { exact: true })
      .waitFor();
    await search.fill("missing");
    await page
      .getByText("No teammates match these filters.", { exact: true })
      .waitFor();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await page
      .getByText("Showing 3 of 3 teammates.", { exact: true })
      .waitFor();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(overflow, false, `Overflow at ${width}px`);
    const audit = await new AxeBuilder({ page })
      .include("#storybook-root")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      audit.violations,
      [],
      `Accessibility violations at ${width}px`,
    );
    await page.screenshot({
      path: `${output}/${width === 1000 ? "members" : "members-mobile"}.png`,
      animations: "disabled",
    });
    console.log(
      JSON.stringify({
        width,
        search: "passed",
        roleFilter: "passed",
        clearFocus: "passed",
        overflow,
        axeViolations: audit.violations.length,
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
