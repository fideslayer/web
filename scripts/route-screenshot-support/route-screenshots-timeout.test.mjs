import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";
import {
  timeoutMessage,
  timeoutSeconds,
} from "./route-screenshots-timeout.mjs";

const root = new URL("../..", import.meta.url).pathname;
const source = readFileSync(
  join(root, "scripts/route-screenshots.mjs"),
  "utf8",
);

test("the run limit comes from the env var, with a default", () => {
  assert.equal(timeoutSeconds({}), 1200);
  assert.equal(timeoutSeconds({ ROUTE_SCREENSHOTS_TIMEOUT_SECONDS: "90" }), 90);
  assert.throws(
    () => timeoutSeconds({ ROUTE_SCREENSHOTS_TIMEOUT_SECONDS: "0" }),
    /integer from 1/,
  );
  assert.throws(
    () => timeoutSeconds({ ROUTE_SCREENSHOTS_TIMEOUT_SECONDS: "soon" }),
    /integer from 1/,
  );
  assert.throws(
    () => timeoutSeconds({ ROUTE_SCREENSHOTS_TIMEOUT_SECONDS: "3000000" }),
    /integer from 1/,
  );
});

test("the timeout message names the stuck route", () => {
  assert.match(
    timeoutMessage(90, new Set(["/environments (dark, audit)"])),
    /timed out after 90 s, route \/environments \(dark, audit\)/,
  );
  assert.match(timeoutMessage(90, new Set()), /before any route started/);
});

test("route-screenshots ends the run on timeout, build included", () => {
  assert.match(source, /setTimeout\(\s*async \(\) => \{/);
  assert.match(source, /console\.error\(timeoutMessage\(/);
  assert.match(source, /process\.exit\(1\)/);
  assert.match(source, /clearTimeout\(watchdog\)/);
  // The build runs in spawnSync, which blocks the watchdog timer.
  assert.match(source, /killSignal: "SIGKILL"/);
  assert.match(source, /build\.error\?\.code === "ETIMEDOUT"/);
});

test("a failed build still closes the mock servers", () => {
  // startNext runs inside the try, so the finally block cleans up when the build throws.
  assert.match(
    source,
    /try \{\s*\/\/ Inside the try[^\n]*\n\s*server = startNext\(/,
  );
});

test("the pinned browser container receives the timeout setting", () => {
  const wrapper = readFileSync(
    join(root, "scripts/pinned-browser/in-pinned-browser.sh"),
    "utf8",
  );

  assert.match(wrapper, /-e ROUTE_SCREENSHOTS_TIMEOUT_SECONDS /);
});
