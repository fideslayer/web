#!/usr/bin/env node
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  cpSync,
} from "node:fs";
import { createServer } from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import AxeBuilder from "@axe-core/playwright";
import {
  outputPathFor,
  routes,
  uniqueRoutePaths,
  viewportSizes,
  viewportSuffix,
} from "./route-manifest/route-screenshot-manifest.mjs";
import { startMockServer } from "./next-navigation/next-navigation-fixtures.mjs";
import { fetchFixtureRoute } from "./route-screenshot-support/route-fixture-fetch.mjs";

import { verifyDynamicDashboard } from "./screenshot-tooling/dynamic-dashboard-screenshot.mjs";
import { waitForFlowDiagram } from "./flows/flow-diagram-screenshot.mjs";
import { runInPinnedBrowser } from "./pinned-browser/pinned-browser.mjs";
import {
  timeoutMessage,
  timeoutSeconds,
} from "./route-screenshot-support/route-screenshots-timeout.mjs";

runInPinnedBrowser(import.meta.url);

const scriptPath = fileURLToPath(import.meta.url);
const webRoot = resolve(dirname(scriptPath), "..");
const runA11y = process.argv.includes("--a11y");
const skipBuild = process.argv.includes("--skip-build");
const captureAfterAudit = process.argv.includes("--capture");
const maxUnchangedScreenshotPixels = 50;
const runSeconds = timeoutSeconds(process.env);
const runDeadline = Date.now() + runSeconds * 1000;
// Routes being visited now, named in the timeout message.
const activeRoutes = new Set();

// The caller sets this to the outputs its diff touches. Unset runs every route.
const selectedRouteOutputs =
  process.env.SCREENSHOT_ROUTE_OUTPUTS === undefined
    ? null
    : new Set(process.env.SCREENSHOT_ROUTE_OUTPUTS.split(",").filter(Boolean));
// Routes are split across this many pages; each page gets its own context.
const routeWorkers = Math.max(
  1,
  Math.min(3, Math.floor(availableParallelism() / 4)),
);
const selectedRoutes = selectedRouteOutputs
  ? routes.filter((route) => selectedRouteOutputs.has(route.output))
  : routes;

// `src/theme-mode/theme.ts` defaults to the dark theme and only switches to light when the
// user asks for it, so the dark theme is what most users actually see. Screenshot
// baselines stay on the single light theme; the accessibility audit covers both.
const auditedColorSchemes = runA11y ? ["dark", "light"] : ["light"];

const screenshotEnv = {
  VITE_DEV_AUTH_BYPASS: "true",
  VITE_SCREENSHOT_MODE: "true",
  VITE_AUTH0_DOMAIN: "screenshots.example.test",
  VITE_AUTH0_CLIENT_ID: "screenshots-client",
  VITE_AUTH0_AUDIENCE: "screenshots-audience",
};

function startNext(port, apiPort, runtimePort) {
  // Next's rewrites() destinations are resolved from process.env when the
  // config is evaluated at build time, not at server start. The mock origins
  // must be present during the build itself or the standalone server bakes in
  // (and proxies to) the next.config.mjs fallback hosts instead of the mocks.
  // page.route interception below is the actual safety net for --skip-build,
  // where a prior build's baked-in ports can no longer match this run's mocks.
  const buildEnv = {
    ...process.env,
    ...screenshotEnv,
    AGENT_RUNTIME_ORIGIN: `http://127.0.0.1:${runtimePort}`,
    API_ORIGIN: `http://127.0.0.1:${apiPort}`,
  };
  const build = skipBuild
    ? { status: 0 }
    : spawnSync("pnpm", ["build:next"], {
        cwd: webRoot,
        env: buildEnv,
        stdio: "inherit",
        // spawnSync blocks the event loop, so the watchdog in main cannot fire during the build.
        timeout: Math.max(1, runDeadline - Date.now()),
        killSignal: "SIGKILL",
      });
  if (build.error?.code === "ETIMEDOUT")
    throw new Error(timeoutMessage(runSeconds, activeRoutes));
  if (build.status !== 0) throw new Error("Next production build must succeed");
  cpSync(
    join(webRoot, ".next/static"),
    join(webRoot, ".next/standalone/.next/static"),
    { recursive: true },
  );
  cpSync(join(webRoot, "public"), join(webRoot, ".next/standalone/public"), {
    recursive: true,
  });
  return spawn("node", [join(webRoot, ".next/standalone/server.js")], {
    detached: process.platform !== "win32",
    stdio: "inherit",
    env: {
      ...buildEnv,
      PORT: String(port),
      HOSTNAME: "127.0.0.1",
    },
  });
}

async function getFreePort() {
  const probe = createServer();
  await new Promise((resolveListen, rejectListen) => {
    probe.once("error", rejectListen);
    probe.listen(0, "127.0.0.1", resolveListen);
  });
  const address = probe.address();
  await new Promise((resolveClose) => probe.close(resolveClose));
  if (address === null || typeof address === "string")
    throw new Error("Could not allocate a test port");
  return address.port;
}

async function waitForServer(baseUrl, server) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {
      // Next is still starting.
    }
    if (server.exitCode !== null)
      throw new Error("Next server exited during startup");
    await new Promise((resolveWait) => setTimeout(resolveWait, 500));
  }
  throw new Error("Next did not become ready");
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform !== "win32" && child.pid) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      child.kill("SIGTERM");
    }
  } else {
    child.kill("SIGTERM");
  }
  await new Promise((resolveExit) => {
    const timeout = setTimeout(resolveExit, 5_000);
    child.once("exit", () => {
      clearTimeout(timeout);
      resolveExit();
    });
  });
}

async function closeServer(server) {
  if (!server?.listening) return;
  await new Promise((resolveClose) => server.close(resolveClose));
}

function isMeaningfullyDifferent(outputPath, capture) {
  if (!existsSync(outputPath)) return true;
  const expected = PNG.sync.read(readFileSync(outputPath));
  const actual = PNG.sync.read(capture);
  if (expected.width !== actual.width || expected.height !== actual.height)
    return true;
  const changedPixels = pixelmatch(
    expected.data,
    actual.data,
    null,
    expected.width,
    expected.height,
    { threshold: 0.1 },
  );
  return changedPixels > maxUnchangedScreenshotPixels;
}

async function waitForVisualStability(page, outputPath, options) {
  let previousCapture;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const capture = await page.screenshot({
      ...options,
      animations: "disabled",
      caret: "hide",
    });
    if (previousCapture?.equals(capture)) {
      if (isMeaningfullyDifferent(outputPath, capture)) {
        writeFileSync(outputPath, capture);
      }
      return;
    }
    previousCapture = capture;
    await page.evaluate(
      () =>
        new Promise((resolveFrame) =>
          requestAnimationFrame(() => requestAnimationFrame(resolveFrame)),
        ),
    );
  }
  throw new Error(
    `Screenshot did not stabilize: ${relative(webRoot, outputPath)}`,
  );
}

async function main() {
  const api = await startMockServer();
  const runtime = await startMockServer();
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let server;
  let browser;
  const cleanup = async () => {
    try {
      await browser?.close();
    } catch {
      /* cleanup must continue after browser teardown errors */
    }
    await stopProcess(server);
    await closeServer(api.server);
    await closeServer(runtime.server);
  };
  // A hang inside the browser or server never rejects, so a timer ends the run.
  const watchdog = setTimeout(
    async () => {
      console.error(timeoutMessage(runSeconds, activeRoutes));
      await Promise.race([
        cleanup(),
        new Promise((resolveWait) => setTimeout(resolveWait, 10_000)),
      ]);
      process.exit(1);
    },
    Math.max(1, runDeadline - Date.now()),
  );
  try {
    // Inside the try so a build failure or timeout still closes the mock servers.
    server = startNext(port, api.port, runtime.port);
    await waitForServer(baseUrl, server);
    browser = await chromium.launch({
      args: ["--disable-gpu", "--force-color-profile=srgb"],
      // A host under load can take longer than 30 s to start Chromium.
      timeout: 120_000,
    });
    // Themes use isolated contexts, so the a11y audit checks them concurrently.
    // The audit and the capture share this server. The parameter shadows runA11y per pass.
    const visitRoutes = async (colorScheme, runA11y, routeList) => {
      const context = await browser.newContext({
        colorScheme,
        deviceScaleFactor: 1,
        locale: "en-US",
        reducedMotion: "reduce",
        timezoneId: "UTC",
        viewport: { width: 1440, height: 1000 },
      });
      const page = await context.newPage();
      // The standalone build's rewrites() destinations are fixed at build time
      // (see startNext). This interception is the actual routing guarantee at
      // runtime, including for --skip-build reruns against a stale build.
      await page.route("**/api/**", async (route) => {
        const url = new URL(route.request().url());
        const targetPort = url.pathname.startsWith("/api/copilotkit")
          ? runtime.port
          : api.port;
        const response = await fetchFixtureRoute(route, targetPort);
        await route.fulfill({ response });
      });
      const browserErrors = [];
      page.on("pageerror", (error) => browserErrors.push(error.message));
      await page.clock.setFixedTime(new Date("2026-01-01T10:00:00.000Z"));
      await page.addInitScript(() => {
        localStorage.setItem(
          "fideslayer.user.systems",
          JSON.stringify([{ id: "demo-system", name: "demo-system" }]),
        );
        localStorage.setItem(
          "fideslayer.environment.prompts",
          JSON.stringify({
            staging: {
              initial_prompt:
                "Open the checkout page and complete a test purchase.",
              site_url: "https://staging.example.test",
              system_name: "demo-system",
            },
          }),
        );
      });
      for (const route of routeList) {
        browserErrors.length = 0;
        const routeLabel = `${route.path} (${colorScheme}${runA11y ? ", audit" : ", capture"})`;
        activeRoutes.add(routeLabel);
        const outputPath = join(webRoot, outputPathFor(route));
        if (!runA11y) {
          await page.setViewportSize(viewportSizes[viewportSuffix(route)]);
          mkdirSync(dirname(outputPath), { recursive: true });
          console.log(
            `capturing ${route.path} -> ${relative(webRoot, outputPath)}`,
          );
        }
        await page.goto(`${baseUrl}${route.path}`, {
          waitUntil: "networkidle",
          timeout: 60_000,
        });
        await page.evaluate(async () => document.fonts.ready);
        await page.addStyleTag({
          content:
            "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }",
        });
        await page.addStyleTag({
          content: "cpk-web-inspector { display: none !important; }",
        });
        // Let initial React effects and their mocked API reads settle before capture.
        if (route.flowDiagram) {
          await waitForFlowDiagram(page, route.flowDiagram);
        } else {
          // Route pages have no render event: wait for the network to go idle, then settle.
          await page.waitForLoadState("networkidle", { timeout: 60_000 });
          // Client-rendered pages fetch after the first network idle: wait for text, then settle.
          await page.waitForFunction(
            () => document.body.innerText.trim().length > 0,
            undefined,
            { timeout: 60_000 },
          );
          await page.waitForTimeout(500);
        }
        if (new URL(route.path, baseUrl).pathname.endsWith("/flow/new")) {
          await page
            .getByRole("button", { name: "Create flow", exact: true })
            .waitFor();
        }
        if (new URL(route.path, baseUrl).pathname.endsWith("/environments")) {
          const management = page.locator(".environment-management-only");
          await management.waitFor();
          await management
            .getByRole("textbox", { name: "Environment name", exact: true })
            .first()
            .waitFor();
          const unrelatedContent = page.locator(
            ".system-run-model, .environment-summary-grid, .environment-run-impact, .system-card",
          );
          if (await unrelatedContent.count()) {
            throw new Error(
              `route ${route.path} contains non-management content`,
            );
          }
          await management
            .getByRole("button", { name: "Add environment", exact: true })
            .waitFor();
          await page.locator(".environment-save-bar").waitFor();
        }
        if (route.path.startsWith("/dynamic-dashboard")) {
          await verifyDynamicDashboard(
            page,
            route.path.includes("dashboardFixture=clock"),
          );
        }
        if (route.spatialExpanded) {
          await page
            .locator(".spg-stage")
            .getByRole("button", { name: "Expand ↗", exact: true })
            .click();
        }
        if (route.spatialPinned) {
          await page.locator(".spg-stage-lock").click();
        }
        const brokenImages = await page
          .locator("img")
          .evaluateAll((images) =>
            images
              .filter((image) => !image.complete || image.naturalWidth === 0)
              .map((image) => image.getAttribute("src")),
          );
        if (brokenImages.length)
          throw new Error(
            `Broken images on ${route.path}: ${brokenImages.join(", ")}`,
          );
        // Under the hook's own build load the body can read blank for a moment: give it time to refill.
        const bodyRefilled = await page
          .waitForFunction(
            () => document.body.innerText.trim().length > 0,
            undefined,
            { timeout: 10_000 },
          )
          .then(
            () => true,
            () => false,
          );
        const bodyText = bodyRefilled
          ? await page.locator("body").innerText()
          : "body stayed empty";
        if (
          browserErrors.length > 0 ||
          !bodyRefilled ||
          bodyText.trim().length === 0 ||
          bodyText.includes("Failed to fetch") ||
          bodyText.includes("Cannot read properties") ||
          /unexpected application error|404 not found/i.test(bodyText)
        ) {
          throw new Error(
            `route ${route.path} rendered an error: ${browserErrors.join("; ")} ${bodyText.slice(0, 300)}`,
          );
        }
        if (
          new URL(route.path, baseUrl).pathname.endsWith("/flows/flow-demo")
        ) {
          await page
            .getByRole("heading", { name: "Checkout smoke flow", exact: true })
            .waitFor();
        }
        if (route.path.startsWith("/workspace/development/systems/")) {
          const expected = new URL(route.path, baseUrl);
          const actual = new URL(page.url());
          if (
            actual.pathname !== expected.pathname ||
            actual.search !== expected.search
          ) {
            throw new Error(`route ${route.path} redirected to ${page.url()}`);
          }
        }
        console.log(
          `verified ${route.path}: ${JSON.stringify(await page.getByRole("heading").allTextContents())}`,
        );
        if (runA11y) {
          const accessibilityResults = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
          if (accessibilityResults.violations.length > 0) {
            throw new Error(
              `${route.path} (${colorScheme} theme) has WCAG violations:\n${JSON.stringify(accessibilityResults.violations, null, 2)}`,
            );
          }
        }
        if (runA11y) {
          const activeControls = [];
          await page.evaluate(() => document.activeElement?.blur());
          for (let index = 0; index < 16; index += 1) {
            await page.keyboard.press("Tab");
            const control = await page.evaluate(() => {
              const element = document.activeElement;
              if (
                !(element instanceof HTMLElement) ||
                element === document.body
              )
                return null;
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              const focusSurface = element.matches(
                ".mantine-SegmentedControl-input",
              )
                ? element.parentElement?.getBoundingClientRect()
                : rect;
              const visuallyRepresented =
                focusSurface &&
                focusSurface.width > 0 &&
                focusSurface.height > 0;
              return {
                visible:
                  (rect.width > 0 &&
                    rect.height > 0 &&
                    style.visibility !== "hidden" &&
                    style.display !== "none") ||
                  Boolean(visuallyRepresented),
                inViewport: rect.bottom >= 0 && rect.top <= window.innerHeight,
                tag: element.tagName,
                className: element.className,
                label:
                  element.getAttribute("aria-label") ??
                  element.textContent?.trim().slice(0, 80),
                rect: {
                  top: rect.top,
                  bottom: rect.bottom,
                  width: rect.width,
                  height: rect.height,
                },
              };
            });
            if (control) {
              if (!control.visible || !control.inViewport) {
                throw new Error(
                  `${route.path} (${colorScheme} theme) moved keyboard focus to a non-visible control: ${JSON.stringify(control)}`,
                );
              }
              activeControls.push(control);
            }
          }
          if (activeControls.length === 0)
            throw new Error(
              `${route.path} (${colorScheme} theme) has no keyboard-focusable controls`,
            );
        }
        if (!runA11y) {
          if (route.scrollToHeading) {
            await page
              .getByRole("heading", { name: route.scrollToHeading })
              .scrollIntoViewIfNeeded();
          }
          if (route.spatialGrid) {
            await page
              .locator(".dynamic-dashboard-grid")
              .evaluate((element) => {
                element.scrollIntoView({ block: "start" });
              });
          }
          // A mobile dashboard is a panned viewport, not a full-document image.
          // Chromium full-page capture changes its horizontal scroll offset.
          const mobileDashboard =
            route.path.startsWith("/dynamic-dashboard") &&
            viewportSuffix(route) === "mobile";
          await waitForVisualStability(page, outputPath, {
            fullPage: !mobileDashboard,
          });
          if (mobileDashboard)
            await verifyDynamicDashboard(
              page,
              route.path.includes("dashboardFixture=clock"),
            );
          const header = readFileSync(outputPath)
            .subarray(0, 8)
            .toString("hex");
          if (header !== "89504e470d0a1a0a")
            throw new Error(`${route.output} is not a PNG`);
        }
        activeRoutes.delete(routeLabel);
      }
      await context.close();
    };
    // Each shard is a page of its own; shards run concurrently in one browser and one server.
    const shardsOf = (list) =>
      Array.from({ length: routeWorkers }, (_, shard) =>
        list.filter((_, index) => index % routeWorkers === shard),
      ).filter((shard) => shard.length > 0);
    if (runA11y) {
      const audited = selectedRoutes.filter(
        (route, index) =>
          selectedRoutes.findIndex((other) => other.path === route.path) ===
          index,
      );
      await Promise.all(
        auditedColorSchemes.flatMap((scheme) =>
          shardsOf(audited).map((shard) => visitRoutes(scheme, true, shard)),
        ),
      );
    }
    // --capture adds the screenshot pass to the audit, in the same run and server.
    if (!runA11y || captureAfterAudit) {
      await Promise.all(
        shardsOf(selectedRoutes).map((shard) =>
          visitRoutes("light", false, shard),
        ),
      );
    }
  } finally {
    clearTimeout(watchdog);
    await cleanup();
  }
  console.log(
    runA11y
      ? `validated ${uniqueRoutePaths.length} routes with axe in the ${auditedColorSchemes.join(" and ")} themes`
      : `generated ${selectedRoutes.length} route screenshots`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
