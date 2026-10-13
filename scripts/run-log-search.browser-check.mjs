import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

// Run against a built Storybook served locally; evidence contains fixtures only.
const base = process.argv[2];
if (!base)
  throw new Error("Pass the local Storybook URL as the first argument");
const browser = await chromium.launch();
try {
  for (const [name, width, height] of [
    ["desktop", 1280, 800],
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
          `${base}/iframe.html?id=components-rundetailsections--log-severity&viewMode=story`,
        );
        const search = page.getByRole("searchbox");
        await search.waitFor();
        const initialLogs = await page.locator("p.report").textContent();
        assert.ok(initialLogs?.length);
        const severity = page.getByRole("combobox");
        await severity.selectOption("warning");
        assert.equal(
          await page.locator("p.report").textContent(),
          "WARN [cache]: retrying request",
        );
        await severity.selectOption("error");
        assert.equal(
          await page.locator("p.report").textContent(),
          "ERROR [api]: failed\n  at fetch()",
        );
        await search.fill("no-entry-matches-this-search-12345");
        assert.equal(await page.locator("p.report").count(), 0);
        assert.ok(await page.getByRole("status").textContent());
        const clear = page.getByRole("button").filter({ hasText: /.+/ });
        await clear.click();
        assert.equal(await search.inputValue(), "");
        assert.equal(await severity.inputValue(), "all");
        assert.equal(
          await search.evaluate(
            (element) => element === document.activeElement,
          ),
          true,
        );
        assert.equal(await page.locator("p.report").textContent(), initialLogs);
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
        );
        const audit = await new AxeBuilder({ page })
          .include("#storybook-root")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        assert.deepEqual(audit.violations, []);
        await page.screenshot({
          path: `src/components/RunDetailSections/screenshots/log-severity-${locale}-${name}.png`,
          fullPage: true,
          animations: "disabled",
        });
        console.log(
          `${locale} ${name}: severity, combined search, clear, focus, overflow and WCAG AA passed`,
        );
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
