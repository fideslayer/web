import { readFileSync } from "node:fs";
import { afterAll, beforeAll, test, expect } from "vitest";
import { chromium } from "playwright";
import { expect as playwrightExpect } from "@playwright/test";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { legacyNextAliases } from "../legacy-next-aliases";
import { mockThreadRuntime } from "./thread-reload-runtime.mjs";

// Under host load the default 5 s expect timeout is too short for real browser state.
const browserExpect = playwrightExpect.configure({ timeout: 60_000 });

// This entry imports the actual runtime/auth providers and production chat.
const fixture = "/src/agent/thread-reload/thread-reload-fixture.tsx";
let server;

// The first request compiles the Vite graph; that cold compile runs once here, not inside each timed test.
beforeAll(async () => {
  server = await createServer({
    configFile: false,
    resolve: { alias: legacyNextAliases },
    plugins: [
      react(),
      {
        name: "thread-reload-document",
        configureServer(vite) {
          vite.middlewares.use("/thread-reload", async (_request, response) => {
            response.setHeader("Content-Type", "text/html");
            response.end(
              await vite.transformIndexHtml(
                "/thread-reload",
                `<html><body><div id="root"></div><script type="module" src="${fixture}"></script></body></html>`,
              ),
            );
          });
        },
      },
    ],
    server: { host: "127.0.0.1", port: 0 },
  });
  await server.listen();
  await server.warmupRequest(fixture);
  // Compile runs in this hook, so it needs its own limit: loaded hosts need more than the 10 s hook default.
}, 120_000);

afterAll(async () => {
  await server?.close();
});

// No agent renders to reload while the user-facing agent is off (src/agent/agentRuntime.ts).
const agentEnabled = /userFacingAgentEnabled\s*=\s*true/.test(
  readFileSync(
    new URL("../../src/agent/agentRuntime.ts", import.meta.url),
    "utf8",
  ),
);
test.skipIf(!agentEnabled).each(["sidebar", "page"])(
  "%s: real reload restores native approval thread, grants and user-scoped selection",
  async (surface) => {
    let browser;
    let page;
    let runtime;
    const errors = [];
    const selection = () =>
      page.evaluate(() =>
        Object.fromEntries(
          Object.entries(localStorage).filter(([key]) =>
            key.startsWith("fideslayer:agent-thread:"),
          ),
        ),
      );
    const key = "fideslayer:agent-thread:reload-user-a";
    try {
      browser = await chromium.launch();
      page = await browser.newPage({
        viewport: { width: 500, height: 1000 },
      });
      page.on("pageerror", (error) => errors.push(error.message));
      runtime = await mockThreadRuntime(page);
      await page.goto(
        `${server.resolvedUrls.local[0]}thread-reload?surface=${surface}`,
        { timeout: 60_000 },
      );
      await page
        .getByTestId("copilot-chat-textarea")
        .fill("Create the reload proof system");
      await page.getByTestId("copilot-send-button").click();
      const approve = page.getByRole("button", {
        name: "Approve",
        exact: true,
      });
      await browserExpect(approve).toBeVisible();
      const original = (await selection())[key];
      expect(original).toBeTruthy();
      expect(runtime.threads.has(original)).toBe(true);
      await page.reload({ timeout: 60_000 });
      await browserExpect(approve).toBeVisible();
      await browserExpect(
        page.getByText("Create the reload proof system", { exact: true }),
      ).toBeVisible();
      await browserExpect(
        page.getByRole("button", { name: "Revoke all approvals" }),
      ).toBeVisible();
      expect(await selection()).toEqual({ [key]: original });
      expect(
        runtime.requests.filter((request) => request.method === "agent/run"),
      ).toHaveLength(1);
      if (process.env.CAPTURE_THREAD_RELOAD === "true")
        await page.screenshot({
          path: `docs/evidence/thread-reload-${surface}.png`,
        });
      const identity = page.getByRole("textbox", { name: "Fixture identity" });
      await identity.fill("reload-user-b");
      await browserExpect(approve).toHaveCount(0);
      await browserExpect(
        page.getByText("Create the reload proof system", { exact: true }),
      ).toHaveCount(0);
      await identity.fill("reload-user-a");
      await browserExpect(approve).toBeVisible();
      expect((await selection())[key]).toBe(original);
      await page
        .getByRole("button", { name: "New thread", exact: true })
        .click();
      await browserExpect(approve).toHaveCount(0);
      await expect
        .poll(async () => (await selection())[key])
        .not.toBe(original);
      const fresh = (await selection())[key];
      await page.reload({ timeout: 60_000 });
      await browserExpect(
        page.getByTestId("copilot-chat-textarea"),
      ).toBeVisible();
      await browserExpect(approve).toHaveCount(0);
      expect((await selection())[key]).toBe(fresh);
      await page
        .getByRole("textbox", { name: "Fixture identity" })
        .fill("reload-user-b");
      await expect
        .poll(
          async () =>
            (await selection())["fideslayer:agent-thread:reload-user-b"],
          { timeout: 60_000 },
        )
        .toBeTruthy();
      expect(
        (await selection())["fideslayer:agent-thread:reload-user-b"],
      ).not.toBe(fresh);
      expect((await selection())[key]).toBe(fresh);
      expect(errors).toEqual([]);
    } catch (error) {
      console.log(
        JSON.stringify({
          requests: runtime?.requests,
          selection: page
            ? await selection().catch(() => undefined)
            : undefined,
          errors,
          text: await page
            ?.locator("body")
            .innerText()
            .catch(() => undefined),
        }),
      );
      throw error;
    } finally {
      await browser?.close();
    }
  },
  // Each test now only drives the browser; the cold Vite compile lives in beforeAll.
  180_000,
);
