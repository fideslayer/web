// Real Next production navigation with deterministic APIs and the existing dev-auth mode.
// This is not evidence of live Auth0 permissions or production service integration.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync } from "node:fs";
import { chromium } from "playwright";
import { expect as baseExpect } from "@playwright/test";
import { startMockServer } from "./next-navigation-fixtures.mjs";

const expect = baseExpect.configure({ timeout: 30_000 });
const api = await startMockServer();
const port = 5319;
const baseURL = `http://127.0.0.1:${port}`;
const environment = {
  ...process.env,
  VITE_DEV_AUTH_BYPASS: "true",
  VITE_SCREENSHOT_MODE: "true",
  VITE_AUTH0_DOMAIN: "screenshots.example.test",
  VITE_AUTH0_CLIENT_ID: "screenshots-client",
  VITE_AUTH0_AUDIENCE: "screenshots-audience",
  API_ORIGIN: `http://127.0.0.1:${api.port}`,
  AGENT_RUNTIME_ORIGIN: `http://127.0.0.1:${api.port}`,
};
let server;
let browser;
try {
  const build = process.argv.includes("--skip-build")
    ? { status: 0 }
    : spawnSync("pnpm", ["build:next"], {
        env: environment,
        stdio: "inherit",
      });
  assert.equal(build.status, 0, "Next production build must succeed");
  cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
  cpSync("public", ".next/standalone/public", { recursive: true });
  server = spawn("node", [".next/standalone/server.js"], {
    detached: true,
    stdio: "inherit",
    env: { ...environment, PORT: String(port), HOSTNAME: "127.0.0.1" },
  });
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      if ((await fetch(baseURL)).ok) {
        ready = true;
        break;
      }
    } catch {
      /* Readiness probe. */
    }
    assert.equal(server.exitCode, null, "Next must stay alive during startup");
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, "Next must become ready");
  browser = await chromium.launch();
  const page = await browser.newPage();
  page.setDefaultTimeout(30_000);
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: `http://127.0.0.1:${api.port}${url.pathname}${url.search}`,
    });
    await route.fulfill({ response });
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (
      /No routes matched|Maximum update depth|unrecoverable UI error/.test(
        message.text(),
      )
    )
      errors.push(message.text());
  });
  const root = "/workspace/development/systems/demo-system";
  await page.goto(baseURL + root);
  await expect(page.locator("main")).toContainText(
    "Manage this System's Flows",
  );
  await page.locator(".top-navbar").evaluate((element) => {
    globalThis.navigationElement = element;
  });
  let documents = 0;
  let flightRequests = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame())
      documents += 1;
    if (request.headers().rsc === "1") flightRequests += 1;
  });
  const visit = async (suffix, content) => {
    const link = page.locator(`.primary-nav a[href="${root}${suffix}"]`);
    await link.click();
    await expect(page).toHaveURL(baseURL + root + suffix);
    await expect(page.locator("main")).toContainText(content);
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".primary-nav a[aria-current=page]")).toHaveCount(
      1,
    );
  };
  await visit("/settings", "Manage this System");
  await visit("/environments", "System management");
  await page.goBack();
  await expect(page.locator("#system-settings-title")).toBeVisible();
  await expect(
    page.locator(`.primary-nav a[href="${root}/settings"]`),
  ).toHaveAttribute("aria-current", "page");
  await page.goForward();
  await expect(page.locator("#environments-title")).toBeVisible();
  await visit("", "Manage this System's Flows");
  for (const [suffix, text] of [
    ["/flows", "Checkout smoke flow"],
    ["/reports", "Checkout release report"],
    ["/runs", "Runs"],
    ["/runs/history", "Run history"],
  ])
    await visit(suffix, text);
  // Native query updates must preserve content and active navigation.
  await visit("/flows", "Checkout smoke flow");
  await page
    .getByRole("textbox", { name: "Search Flows", exact: true })
    .fill("checkout");
  await expect(page).toHaveURL(/query=checkout/);
  await expect(page.locator("main")).toContainText("Checkout smoke flow");
  await page.locator(".brand-link").click();
  await expect(page).toHaveURL(baseURL + "/");
  await page.locator(`main a[href="${root}"]`).first().click();
  await expect(page.locator("main")).toContainText(
    "Manage this System's Flows",
  );
  assert.equal(
    await page
      .locator(".top-navbar")
      .evaluate((element) => element === globalThis.navigationElement),
    true,
    "The shared layout must not remount between tabs",
  );
  assert.equal(documents, 0, "Navigation must not reload documents");
  assert.ok(
    flightRequests > 0,
    "Next must request destination Flight payloads",
  );
  for (const alias of [
    "/systems/demo-system",
    "/workspaces/development/systems/demo-system",
    root,
  ]) {
    for (const [suffix, text] of [
      ["", "Manage this System's Flows"],
      ["/settings", "Manage this System"],
      ["/environments", "System management"],
    ]) {
      await page.goto(baseURL + alias + suffix, {
        waitUntil: "domcontentloaded",
      });
      await expect(page.locator("main")).toContainText(text);
      await expect(
        page.locator(".primary-nav a[aria-current=page]"),
      ).toHaveCount(1);
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: production Next tabs, aliases, active states, history, query updates, leave/reenter, persistent layout, Flight requests and zero document reloads (mock APIs/dev auth only)",
  );
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    process.kill(-server.pid, "SIGTERM");
    await new Promise((resolve) => server.once("exit", resolve));
  }
  api.server.closeAllConnections();
  await new Promise((resolve) => api.server.close(resolve));
}
