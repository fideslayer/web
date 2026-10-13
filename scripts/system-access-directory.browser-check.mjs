import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

// Local Storybook fixtures only; does not mutate live System memberships.
const baseUrl = process.argv[2];
assert.ok(baseUrl, "Pass the local Storybook URL");
const output = "src/components/SystemAccessDirectory/screenshots";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1000, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.goto(
      `${baseUrl}/iframe.html?id=systems-settings-member-directory--default&viewMode=story`,
    );
    const search = page.getByRole("searchbox", { name: "Search teammates" });
    await search.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const status = page.getByRole("status", { name: "Search teammates" });
    assert.equal(await status.textContent(), "Showing 3 of 3 teammates.");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    assert.equal(overflow, false, `Directory overflows at ${width}px`);
    await page.screenshot({
      path: `${output}/directory-${width}.png`,
      animations: "disabled",
    });
    await search.fill("SAM");
    assert.equal(await status.textContent(), "Showing 1 of 3 teammates.");
    await page
      .getByRole("combobox", { name: "Filter by role" })
      .selectOption("owner");
    await page.getByText("No teammates match your filters.").waitFor();
    await page.screenshot({
      path: `${output}/no-results-${width}.png`,
      animations: "disabled",
    });
    await page.getByRole("button", { name: "Clear filters" }).click();
    assert.equal(
      await search.evaluate((element) => element === document.activeElement),
      true,
    );
    assert.equal(await status.textContent(), "Showing 3 of 3 teammates.");
    await page.keyboard.press("Tab");
    assert.equal(
      await page
        .getByRole("combobox", { name: "Filter by role" })
        .evaluate((element) => element === document.activeElement),
      true,
    );
    const results = await new AxeBuilder({ page })
      .include("#storybook-root")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      results.violations,
      [],
      `Accessibility violations at ${width}px`,
    );
    console.log(
      JSON.stringify({
        width,
        searchAndRoleFilter: "passed",
        keyboard: "passed",
        overflow,
        axeViolations: results.violations.length,
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
