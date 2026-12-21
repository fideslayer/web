import assert from "node:assert/strict";
import { test } from "vitest";
import { withScreenshotCleanup } from "./screenshot-cleanup.mjs";

test("cleanup preserves the original capture error and still runs every cleanup", async () => {
  const primary = new Error("page.screenshot: browser disconnected");
  const secondary = new Error("browserContext.close: target closed");
  const calls = [];
  await assert.rejects(
    withScreenshotCleanup(async () => {
      throw primary;
    }, [
      async () => {
        calls.push("context");
        throw secondary;
      },
      async () => {
        calls.push("server");
      },
    ]),
    (error) => {
      assert.deepEqual(error.errors, [primary, secondary]);
      assert.equal(error.cause, primary);
      return true;
    },
  );
  assert.deepEqual(calls, ["context", "server"]);
});

test("cleanup-only errors fail the capture, rather than being swallowed", async () => {
  const failure = new Error("close failed");
  await assert.rejects(
    withScreenshotCleanup(async () => {}, [
      async () => {
        throw failure;
      },
    ]),
    (error) => error === failure,
  );
});

test("a primary error is rethrown unchanged when cleanup succeeds", async () => {
  const failure = new Error("capture failed");
  await assert.rejects(
    withScreenshotCleanup(async () => {
      throw failure;
    }, [async () => {}]),
    (error) => error === failure,
  );
});

test("successful capture and cleanup return the capture result", async () => {
  assert.equal(
    await withScreenshotCleanup(async () => "captured", [async () => {}]),
    "captured",
  );
});
