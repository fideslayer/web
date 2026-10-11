// Production Next UI with deterministic API fixtures, not live service evidence.
// Run after pnpm screenshots:routes builds the fixture-enabled production app.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { startMockServer } from "./next-navigation-fixtures.mjs";

const api = await startMockServer();
const base = "http://127.0.0.1:5327";
const history = "/workspace/development/systems/demo-system/runs/history";
const output = "evidence/run-history-archive";
const server = spawn("node", [".next/standalone/server.js"], {
  env: { ...process.env, PORT: "5327", HOSTNAME: "127.0.0.1" },
  stdio: "inherit",
});
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      if ((await fetch(base)).ok) {
        ready = true;
        break;
      }
    } catch {
      /* startup */
    }
    assert.equal(server.exitCode, null);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, "Next server becomes ready");
  browser = await chromium.launch();
  mkdirSync(output, { recursive: true });
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      locale: "en-US",
      timezoneId: "UTC",
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/api/**", async (route) => {
      const url = new URL(route.request().url());
      const response = await route.fetch({
        url: `http://127.0.0.1:${api.port}${url.pathname}${url.search}`,
      });
      if (url.pathname === "/api/v1/runs") {
        const runs = await response.json();
        await route.fulfill({
          response,
          json: runs.map((run) => ({
            ...run,
            archived_at: run.id === "run-demo" ? "2026-01-12T10:00:00Z" : null,
          })),
        });
      } else await route.fulfill({ response });
    });
    await page.goto(`${base}${history}?page=2`, { waitUntil: "networkidle" });
    const archive = page.getByRole("combobox", { name: "Archive status" });
    await archive.selectOption("archived");
    await expect(page).toHaveURL(`${base}${history}?archive=archived`);
    await expect(page.locator("main article")).toHaveCount(1);
    await expect(page.locator("main article")).toContainText("archived");
    await page.reload({ waitUntil: "networkidle" });
    await expect(archive).toHaveValue("archived");
    await expect(page.locator("main article")).toHaveCount(1);
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download CSV" }).click();
    const stream = await (await downloadEvent).createReadStream();
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const csv = Buffer.concat(chunks).toString();
    assert.ok(csv.includes("run-demo"));
    assert.ok(!csv.includes("run-history-"));
    await archive.focus();
    await expect(archive).toBeFocused();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    const audit = await new AxeBuilder({ page })
      .include("main")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(audit.violations, []);
    await archive.blur();
    await page.screenshot({
      path: `${output}/archive-filter.${name}.png`,
      fullPage: true,
      animations: "disabled",
    });
    const detailLink = page.locator("main article a");
    const href = await detailLink.getAttribute("href");
    assert.equal(
      new URL(href, base).searchParams.get("returnTo"),
      `${history}?archive=archived`,
    );
    await archive.selectOption("unarchived");
    await expect(page.locator("main article")).toHaveCount(10);
    await expect(
      page.locator("main article").getByText("archived", { exact: true }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(archive).toHaveValue("all");
    await expect(page).toHaveURL(`${base}${history}`);
    await page.goto(`${base}${history}?archive=archived&attention=1`, {
      waitUntil: "networkidle",
    });
    await expect(page.locator("main article")).toHaveCount(0);
    await expect(
      page.getByText("No Runs match the selected filters."),
    ).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).first().click();
    await expect(page.locator("main article")).toHaveCount(10);
    assert.deepEqual(errors, []);
    console.log(
      `${name}: URL/reload/page reset, archive badge, filtered CSV, return context, clear/empty recovery, focus, overflow, WCAG AA passed`,
    );
    await context.close();
  }
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    server.kill("SIGTERM");
    await new Promise((resolve) => server.once("exit", resolve));
  }
  api.server.closeAllConnections();
  await new Promise((resolve) => api.server.close(resolve));
}
