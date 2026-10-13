import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

const baseUrl = process.argv[2];
assert.ok(baseUrl, "Pass the local Storybook URL");
const output = "src/components/RunDetailSections/screenshots";
const storyPath =
  "/iframe.html?id=components-rundetailsections--logs&viewMode=story";
const expectedDownload = "Dashboard greeting visible";

async function audit(page, state) {
  const result = await new AxeBuilder({ page })
    .include("#storybook-root")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    result.violations,
    [],
    `Accessibility violations for ${state}`,
  );
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [name, width, height] of [
    ["desktop", 1280, 800],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({
      acceptDownloads: true,
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      await page.goto(`${baseUrl}${storyPath}`);
      await page.evaluate(() => document.fonts.ready);
      const search = page.getByRole("searchbox", { name: "Search run logs" });
      const downloadButton = page.getByRole("button", {
        name: "Download matching logs",
      });

      await search.fill("dashboard");
      const downloadEvent = page.waitForEvent("download");
      await downloadButton.click();
      const download = await downloadEvent;
      const downloadPath = await download.path();
      assert.ok(downloadPath, "Browser did not produce a downloaded file");
      assert.equal(await readFile(downloadPath, "utf8"), expectedDownload);
      assert.match(
        await download.suggestedFilename(),
        /^fideslayer-run-logs-\d{4}-\d{2}-\d{2}\.txt$/,
      );
      await assert.doesNotReject(() =>
        page.getByText(expectedDownload).waitFor(),
      );
      await assert.doesNotReject(() =>
        page.getByText("Download started.").waitFor(),
      );
      await audit(page, `${name} success state`);
      await page.screenshot({
        path: `${output}/run-log-download-${name}.png`,
        fullPage: true,
        animations: "disabled",
      });

      await search.fill("no-entry-matches-this-search-12345");
      assert.equal(await page.locator("p.report").count(), 0);
      assert.equal(await downloadButton.isDisabled(), true);
      assert.ok(await page.getByRole("status").textContent());
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      assert.equal(overflow, false, `Overflow at ${width}px`);
      await audit(page, `${name} empty state`);
      console.log(
        JSON.stringify({
          viewport: name,
          downloadContents: "passed",
          filtered: true,
          emptyDownloadDisabled: true,
          overflow,
          successAxeViolations: 0,
          emptyAxeViolations: 0,
        }),
      );
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
