import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

// Serve a built Storybook locally. All evidence uses existing story fixtures.
const base = process.argv[2];
if (!base)
  throw new Error("Pass the local Storybook URL as the first argument");
const browser = await chromium.launch();
try {
  for (const [name, width, height] of [
    ["desktop", 1280, 900],
    ["mobile", 390, 844],
  ]) {
    for (const locale of ["en", "es", "he", "hi"]) {
      const context = await browser.newContext({
        viewport: { width, height },
        locale,
        reducedMotion: "reduce",
      });
      try {
        const page = await context.newPage();
        await page.goto(
          `${base}/iframe.html?id=components-systemoverviewdashboard--overview&viewMode=story`,
        );
        const search = page.getByRole("searchbox");
        await search.waitFor();
        const summary = await page
          .locator(".systems-overview-stats")
          .textContent();
        assert.equal(await page.locator(".system-overview-card").count(), 4);
        for (const [state, query, count] of [
          ["filtered", " PORTAL ", 2],
          ["no-match", "missing-system", 0],
        ]) {
          await search.fill(query);
          await page.waitForFunction(
            (expected) =>
              document.querySelectorAll(".system-overview-card").length ===
              expected,
            count,
          );
          assert.equal(
            await page.locator(".systems-overview-stats").textContent(),
            summary,
          );
          assert.equal(
            await page.locator(".systems-empty-state").count(),
            count === 0 ? 1 : 0,
          );
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          );
          const audit = await new AxeBuilder({ page })
            .include("#storybook-root")
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze();
          assert.deepEqual(audit.violations, []);
          await page.screenshot({
            path: `src/components/SystemOverviewDashboard/screenshots/search-${locale}-${name}-${state}.png`,
            fullPage: true,
            animations: "disabled",
          });
        }
        await page.locator(".systems-empty-state button").click();
        assert.equal(await search.inputValue(), "");
        assert.equal(
          await search.evaluate(
            (element) => element === document.activeElement,
          ),
          true,
        );
        assert.equal(await page.locator(".system-overview-card").count(), 4);
        console.log(
          `${locale} ${name}: filtering, no-match, summary, reset focus, overflow and WCAG passed`,
        );
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
