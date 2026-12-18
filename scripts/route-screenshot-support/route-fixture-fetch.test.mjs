import assert from "node:assert/strict";
import { afterAll, beforeAll, test } from "vitest";
import { chromium } from "playwright";
import { startMockServer } from "../next-navigation/next-navigation-fixtures.mjs";
import { fetchFixtureRoute } from "./route-fixture-fetch.mjs";

let browser;

// One Chromium serves every probe; launching it per probe made the first probe pay the cold start under load.
beforeAll(async () => {
  browser = await chromium.launch();
}, 120_000);

afterAll(async () => {
  await browser?.close();
});

async function probe({
  resets = 0,
  method = "GET",
  legacy = false,
  status,
  stopped = false,
}) {
  const api = await startMockServer();
  const [serveFixture] = api.server.listeners("request");
  api.server.removeAllListeners("request");
  let attempts = 0;
  api.server.on("request", (request, response) => {
    attempts += 1;
    if (attempts <= resets) {
      request.socket.resetAndDestroy();
    } else if (status) {
      response.writeHead(status);
      response.end("fixture failure");
    } else {
      serveFixture(request, response);
    }
  });
  if (stopped) await new Promise((resolve) => api.server.close(resolve));
  const context = await browser.newContext();
  let failure;
  let result;
  try {
    const page = await context.newPage();
    await page.route("http://fixture.test/**", async (route) => {
      try {
        const response = legacy
          ? await route.fetch({
              url: `http://127.0.0.1:${api.port}/api/v1/runs`,
            })
          : await fetchFixtureRoute(route, api.port);
        result = { status: response.status(), body: await response.text() };
        await route.fulfill({ response });
      } catch (error) {
        failure = error;
        await route.abort();
      }
    });
    // Catch the browser's failed request; assert the original handler error below.
    await page.evaluate(async (method) => {
      try {
        await fetch("http://fixture.test/api/v1/runs", { method });
      } catch {
        // The route handler retains the actual transport error.
      }
    }, method);
    await page.unrouteAll({ behavior: "wait" });
    return { attempts, failure, result, listening: api.server.listening };
  } finally {
    await context.close();
    await new Promise((resolve) => api.server.close(resolve));
  }
}

// A probe still runs a mock server and page round trip; 30 s timed out under CI load.
const PROBE_TIMEOUT_MS = 60_000;

test(
  "the original handler fails on a reset while its fixture server stays alive",
  async () => {
    const result = await probe({ resets: 1, legacy: true });
    assert.match(result.failure.message, /ECONNRESET/);
    assert.equal(result.attempts, 1);
    assert.equal(result.listening, true);
  },
  PROBE_TIMEOUT_MS,
);

test(
  "one reset of a GET recovers to the actual runs fixture",
  async () => {
    const result = await probe({ resets: 1 });
    assert.equal(result.failure, undefined);
    assert.equal(result.attempts, 2);
    assert.equal(result.result.status, 200);
    assert.equal(JSON.parse(result.result.body)[0].id, "run-demo");
  },
  PROBE_TIMEOUT_MS,
);

test(
  "persistent resets still reject after exactly two GET attempts",
  async () => {
    const result = await probe({ resets: 10 });
    assert.match(result.failure.message, /ECONNRESET/);
    assert.equal(result.attempts, 2);
    assert.equal(result.result, undefined);
  },
  PROBE_TIMEOUT_MS,
);

test(
  "POST resets are not retried",
  async () => {
    const result = await probe({ resets: 1, method: "POST" });
    assert.match(result.failure.message, /ECONNRESET/);
    assert.equal(result.attempts, 1);
  },
  PROBE_TIMEOUT_MS,
);

test(
  "a stopped fixture server still fails with ECONNREFUSED",
  async () => {
    const result = await probe({ stopped: true });
    assert.match(result.failure.message, /ECONNREFUSED/);
    assert.equal(result.attempts, 0);
    assert.equal(result.result, undefined);
    assert.equal(result.listening, false);
  },
  PROBE_TIMEOUT_MS,
);

test(
  "HTTP failures are passed through unchanged, not retried or fabricated",
  async () => {
    const result = await probe({ status: 503 });
    assert.equal(result.attempts, 1);
    assert.equal(result.result.status, 503);
    assert.equal(result.result.body, "fixture failure");
  },
  PROBE_TIMEOUT_MS,
);
