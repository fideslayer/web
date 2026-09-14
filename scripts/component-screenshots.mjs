#!/usr/bin/env node
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { screenshotPathCollisions } from "./screenshot-paths.mjs";

const scriptPath = fileURLToPath(import.meta.url);
const webRoot = resolve(dirname(scriptPath), "..");
const repoRoot = resolve(webRoot, "../..");
const staticRoot = join(webRoot, "storybook-static");
const componentsRoot = join(webRoot, "src/components");
const checkMode = process.argv.includes("--check");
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
    stdio: "inherit",
    shell: false,
  });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed with exit ${result.status}`,
    );
  }
}

function slugifyStoryName(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function storyComponentDirectory(entry) {
  const importPath = entry.importPath;
  if (typeof importPath !== "string") {
    throw new Error(`Story ${entry.id} is missing importPath`);
  }

  const sourcePath = resolve(webRoot, importPath);
  if (!sourcePath.startsWith(`${componentsRoot}/`)) {
    throw new Error(
      `Story ${entry.id} importPath is outside src/components: ${importPath}`,
    );
  }
  return dirname(sourcePath);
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
    timeout: 30_000,
  };
  try {
    return await chromium.launch(launchOptions);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("Executable doesn't exist")) {
      run("pnpm", ["exec", "playwright", "install", "chromium"]);
      return chromium.launch(launchOptions);
    }
    return chromium.launch({ ...launchOptions, channel: "chrome" });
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
  const componentDirectory = storyComponentDirectory(story);
  const screenshotName = `${slugifyStoryName(story.name)}.png`;
  return join(componentDirectory, "screenshots", screenshotName);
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

async function main() {
  // Storybook 10.5 emits the static story index for screenshot inventory in test builds.
  run("pnpm", ["exec", "storybook", "build", "--test"]);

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

  if (checkMode) {
    validateExistingScreenshots(stories);
    rmSync(staticRoot, { recursive: true, force: true });
    console.log("component screenshots exist for every Storybook story");
    return;
  }

  const { server, port } = await startStaticServer();
  let browser;
  try {
    browser = await launchChromium();

    for (const story of stories) {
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
      const page = await context.newPage();
      try {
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
        await page.waitForTimeout(1_500);
        const storyError = page.locator(".sb-errordisplay");
        if (await storyError.isVisible()) {
          throw new Error(
            `Story ${story.id} failed: ${await storyError.innerText()}`,
          );
        }
        await writeStableScreenshot(page, screenshotPath);
        assertPng(screenshotPath);
      } finally {
        await context.close();
      }
    }
  } finally {
    if (browser) {
      await browser.close();
    }
    await new Promise((resolveClose) => server.close(resolveClose));
    rmSync(staticRoot, { recursive: true, force: true });
  }

  console.log(`generated ${stories.length} component screenshots`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
