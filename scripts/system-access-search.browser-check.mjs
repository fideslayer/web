import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

// Run against local built Storybook. All data is a deterministic UI fixture.
const baseUrl = process.argv[2];
assert.ok(baseUrl, "Pass the local Storybook URL");
const output = "src/components/SystemAccessMemberSearch/screenshots";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1000, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 700 },
    });
    const page = await context.newPage();
    await page.goto(
      `${baseUrl}/iframe.html?id=systems-settings-systemaccessmembersearch--default&viewMode=story`,
    );
    const search = page.getByRole("textbox", { name: "Search teammates" });
    await search.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const capture = async (state) => {
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      const results = await new AxeBuilder({ page })
        .include("#storybook-root")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(results.violations, []);
      await page.screenshot({
        path: `${output}/${state}-${width}.png`,
        animations: "disabled",
      });
      console.log(
        JSON.stringify({
          width,
          state,
          axeViolations: results.violations.length,
          overflow: false,
        }),
      );
    };
    await capture("list");
    await search.fill("  MARTA ");
    await page.getByText("Showing 1 of 3 teammates").waitFor();
    await page.getByRole("textbox", { name: "Filter by role" }).click();
    await page.getByRole("option", { name: "Manager", exact: true }).click();
    await capture("filtered");
    await search.fill("absent");
    await page.getByText("No teammates match these filters.").waitFor();
    await capture("no-matches");
    await page.getByRole("button", { name: "Clear filters" }).focus();
    await page.keyboard.press("Enter");
    assert.equal(await search.inputValue(), "");
    assert.equal(
      await search.evaluate((element) => document.activeElement === element),
      true,
    );
    await page.getByText("Showing 3 of 3 teammates").waitFor();
    await context.close();
  }
} finally {
  await browser.close();
}
