#!/usr/bin/env node
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { availableParallelism } from "node:os";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { withScreenshotCleanup } from "./screenshot-support/screenshot-cleanup.mjs";
import {
  isBlankCapture,
  mustHaveContent,
} from "./screenshot-support/screenshot-content.mjs";
import { runInPinnedBrowser } from "./pinned-browser/pinned-browser.mjs";
import {
  assertPluginStories,
  dashboardPluginsRoot,
  storyScreenshotPath,
  screenshotPathCollisions,
} from "./screenshot-tooling/screenshot-paths.mjs";

runInPinnedBrowser(import.meta.url);

const scriptPath = fileURLToPath(import.meta.url);
const webRoot = resolve(dirname(scriptPath), "..");
const repoRoot = resolve(webRoot, "../..");
const staticRoot = join(webRoot, "storybook-static");

const checkMode = process.argv.includes("--check");
// Stories run in a small pool: each worker has its own browser context in the same browser.
const captureWorkers = Math.max(
  1,
  Math.min(4, Math.floor(availableParallelism() / 3)),
);
async function runPool(items, size, task) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const item = items[next];
        next += 1;
        await task(item);
      }
    }),
  );
}
// --validate builds Storybook once, captures, then checks every story has a screenshot.
const validateMode = process.argv.includes("--validate");
const maxUnchangedScreenshotPixels = 50;

const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".ico", "image/x-icon"],
]);

function run(command, args, options = {}) {
  console.log(`== ${command} ${args.join(" ")} ==`);
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? webRoot,
    env: options.env ?? process.env,
    stdio: "inherit",
    shell: false,
  });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed with exit ${result.status}`,
    );
  }
}

function startStaticServer() {
  const server = createServer((request, response) => {
    try {
      const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
      let filePath = resolve(
        staticRoot,
        `.${decodeURIComponent(requestUrl.pathname)}`,
      );

      if (!filePath.startsWith(staticRoot)) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
      }

      if (!existsSync(filePath)) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }

      if (statSync(filePath).isDirectory()) {
        filePath = join(filePath, "index.html");
      }

      response.writeHead(200, {
        "content-type":
          contentTypes.get(extname(filePath)) ?? "application/octet-stream",
      });
      createReadStream(filePath).pipe(response);
    } catch (error) {
      response.writeHead(500);
      response.end(error instanceof Error ? error.message : String(error));
    }
  });

  return new Promise((resolveServer) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        throw new Error("Could not determine Storybook static server port");
      }
      resolveServer({ server, port: address.port });
    });
  });
}

async function launchChromium() {
  const launchOptions = {
    args: ["--disable-gpu", "--force-color-profile=srgb"],
    // Launch can exceed 30 s on a host under load; a longer wait keeps the run from failing.
    timeout: 120_000,
  };
  try {
    return await chromium.launch(launchOptions);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // The pinned image ships the bundled Chromium; no system Chrome channel is used.
    if (!message.includes("Executable doesn't exist")) throw error;
    run("pnpm", ["exec", "playwright", "install", "chromium"]);
    return chromium.launch(launchOptions);
  }
}

function assertPng(path) {
  const bytes = readFileSync(path);
  const pngHeader = bytes.subarray(0, 8).toString("hex");
  if (pngHeader !== "89504e470d0a1a0a") {
    throw new Error(`${path} is not a PNG`);
  }
  if (bytes.length === 0) {
    throw new Error(`${path} is empty`);
  }
}

function isMeaningfullyDifferent(screenshotPath, capture) {
  if (!existsSync(screenshotPath)) return true;
  const expected = PNG.sync.read(readFileSync(screenshotPath));
  const actual = PNG.sync.read(capture);
  if (expected.width !== actual.width || expected.height !== actual.height)
    return true;
  return (
    pixelmatch(
      expected.data,
      actual.data,
      null,
      expected.width,
      expected.height,
      { threshold: 0.1 },
    ) > maxUnchangedScreenshotPixels
  );
}

async function writeStableScreenshot(page, screenshotPath) {
  let previousCapture;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const capture = await page.screenshot({
      animations: "disabled",
      caret: "hide",
    });
    if (previousCapture?.equals(capture)) {
      if (isMeaningfullyDifferent(screenshotPath, capture)) {
        writeFileSync(screenshotPath, capture);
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
    `Screenshot did not stabilize: ${relative(webRoot, screenshotPath)}`,
  );
}

function expectedScreenshotPath(story) {
  return storyScreenshotPath(webRoot, story);
}

function validateUniqueScreenshotPaths(stories) {
  const collisions = screenshotPathCollisions(
    stories.map((story) => ({
      id: story.id,
      screenshotPath: expectedScreenshotPath(story),
    })),
  );
  if (collisions.length > 0) {
    const details = collisions
      .map(
        ({ path, storyIds }) =>
          `${relative(webRoot, path)}: ${storyIds.join(", ")}`,
      )
      .join("\n");
    throw new Error(`Duplicate component screenshot paths:\n${details}`);
  }
}

function validateExistingScreenshots(stories) {
  const expectedPaths = stories.map(expectedScreenshotPath);
  for (const screenshotPath of expectedPaths) {
    if (!existsSync(screenshotPath)) {
      throw new Error(
        `Missing component screenshot: ${relative(webRoot, screenshotPath)}`,
      );
    }
    assertPng(screenshotPath);
  }

  console.log(`validated ${expectedPaths.length} component screenshots`);
}

// Waits until the page shows content: a lazy component can still be on its spinner.
async function waitForContent(page, storyId) {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    const capture = await page.screenshot({
      animations: "disabled",
      caret: "hide",
    });
    if (!isBlankCapture(capture)) return;
    await page.waitForTimeout(500);
  }
  throw new Error(`Story ${storyId} stayed blank: its content never rendered`);
}

async function main() {
  // Storybook 10.5 emits the static story index for screenshot inventory in test builds.
  // A narrowed capture builds only the stories its diff touches (see .storybook/main.ts).
  const narrowed = process.env.SCREENSHOT_STORYBOOK_NARROW === "1";
  // A killed run can leave the previous build output behind, and Storybook then fails with EEXIST.
  rmSync(staticRoot, { recursive: true, force: true });
  run("pnpm", ["exec", "storybook", "build", "--test"], {
    env: {
      ...process.env,
      STORYBOOK_STORY_FILES: narrowed
        ? (process.env.SCREENSHOT_STORY_IMPORT_PATHS ?? "")
        : "",
    },
  });

  const indexPath = join(staticRoot, "index.json");
  const storybookIndex = JSON.parse(readFileSync(indexPath, "utf8"));
  const stories = Object.values(storybookIndex.entries)
    .filter((entry) => entry.type === "story")
    .sort((left, right) => left.id.localeCompare(right.id));

  if (stories.length === 0) {
    throw new Error(
      "No Storybook stories found in storybook-static/index.json",
    );
  }
  validateUniqueScreenshotPaths(stories);
  // A narrowed index holds only the touched stories, so the plugin coverage check runs on full builds only.
  if (process.env.SCREENSHOT_STORYBOOK_NARROW !== "1")
    assertPluginStories(
      webRoot,
      readdirSync(join(webRoot, dashboardPluginsRoot), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name),
      stories,
    );

  // The caller sets this to the stories its diff touches. Unset captures every story.
  const selectedImportPaths =
    process.env.SCREENSHOT_STORY_IMPORT_PATHS === undefined
      ? null
      : new Set(
          process.env.SCREENSHOT_STORY_IMPORT_PATHS.split(",").filter(Boolean),
        );
  const storiesToCapture = selectedImportPaths
    ? stories.filter((story) => selectedImportPaths.has(story.importPath))
    : stories;

  if (checkMode) {
    validateExistingScreenshots(stories);
    rmSync(staticRoot, { recursive: true, force: true });
    console.log("component screenshots exist for every Storybook story");
    return;
  }

  const { server, port } = await startStaticServer();
  let browser;
  await withScreenshotCleanup(async () => {
    browser = await launchChromium();

    await runPool(storiesToCapture, captureWorkers, async (story) => {
      const screenshotPath = expectedScreenshotPath(story);
      mkdirSync(dirname(screenshotPath), { recursive: true });
      const context = await browser.newContext({
        colorScheme: "light",
        deviceScaleFactor: 1,
        locale: "en-US",
        reducedMotion: "reduce",
        timezoneId: "UTC",
        viewport: { width: 1000, height: 700 },
      });
      // Storybook announces each finished render on its channel. The hook records it before the page loads.
      await context.addInitScript(() => {
        window.__storyRendered = false;
        const attach = setInterval(() => {
          const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
          if (!channel) return;
          clearInterval(attach);
          channel.on("storyRendered", () => {
            window.__storyRendered = true;
          });
        }, 10);
      });
      await withScreenshotCleanup(async () => {
        const page = await context.newPage();
        page.on("crash", () => console.error(`Page crashed: ${story.id}`));
        await page.clock.setFixedTime(new Date("2026-01-01T10:00:00.000Z"));
        const url = `http://127.0.0.1:${port}/iframe.html?id=${story.id}&viewMode=story`;
        console.log(
          `capturing ${relative(webRoot, screenshotPath)} from ${story.id}`,
        );
        await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
        await page.evaluate(async () => document.fonts.ready);
        await page.addStyleTag({
          content:
            "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }",
        });
        // The render is done when Storybook says so, or when it reports an error.
        await page.waitForFunction(
          () =>
            window.__storyRendered === true ||
            document.querySelector(".sb-errordisplay") !== null,
          undefined,
          { timeout: 60_000 },
        );
        // storyRendered can fire while a lazy component still shows its Suspense fallback.
        await page.waitForLoadState("networkidle", { timeout: 60_000 });
        await page.waitForTimeout(1_500);
        if (mustHaveContent(story)) await waitForContent(page, story.id);
        const storyError = page.locator(".sb-errordisplay");
        if (await storyError.isVisible()) {
          throw new Error(
            `Story ${story.id} failed: ${await storyError.innerText()}`,
          );
        }
        await writeStableScreenshot(page, screenshotPath);
        assertPng(screenshotPath);
      }, [() => context.close()]);
    });
  }, [
    async () => {
      if (browser) await browser.close();
    },
    () =>
      new Promise((resolveClose, rejectClose) =>
        server.close((error) => (error ? rejectClose(error) : resolveClose())),
      ),
    () => rmSync(staticRoot, { recursive: true, force: true }),
  ]);

  console.log(`generated ${storiesToCapture.length} component screenshots`);
  // A narrowed build holds only the touched stories; unchanged stories keep their committed PNGs.
  if (validateMode) validateExistingScreenshots(storiesToCapture);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
