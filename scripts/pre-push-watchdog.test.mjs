import assert from "node:assert/strict";
import { test } from "vitest";
import { isHung, watchdogReport } from "./pre-push-watchdog.mjs";

const running = [
  { name: "knip", started: 1000 },
  { name: "wcag-audit", started: 100 },
];

test("an idle host fails the push and names the slowest running steps", () => {
  const report = watchdogReport({
    running,
    now: 1000,
    budget: 600,
    load: 2,
    cores: 12,
  });
  assert.equal(report.fail, true);
  assert.equal(
    report.text,
    "pre-push passed 600s and still runs: wcag-audit 900s, knip 0s",
  );
});

test("a loaded host only warns", () => {
  const report = watchdogReport({
    running,
    now: 1000,
    budget: 600,
    load: 40,
    cores: 12,
  });
  assert.equal(report.fail, false);
  assert.match(report.text, /^pre-push warning: .*load 40 on 12 cores$/);
});

test("the hard ceiling fails the push even on a loaded host", () => {
  const report = watchdogReport({
    running,
    now: 1000,
    budget: 600,
    load: 67,
    cores: 10,
    atCeiling: true,
  });
  assert.equal(report.fail, true);
  assert.equal(
    report.text,
    "pre-push hit the hard ceiling of 1800s and still runs: wcag-audit 900s, knip 0s",
  );
});

test("containers idle for five minutes count as hung", () => {
  assert.equal(isHung(Array(10).fill(0.2)), true);
  assert.equal(isHung([50, ...Array(9).fill(0)]), false);
  assert.equal(isHung(Array(9).fill(0)), false);
  assert.equal(isHung([]), false);
});

test("the watchdog process stops the hook at the budget or ceiling and names the running step", async () => {
  const { spawn } = await import("node:child_process");
  const { mkdtempSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join, resolve } = await import("node:path");
  const directory = mkdtempSync(join(tmpdir(), "pre-push-watchdog-"));
  writeFileSync(
    join(directory, "slow-step"),
    String(Math.floor(Date.now() / 1000) - 5),
  );
  const hook = spawn("sleep", ["30"]);
  const exited = new Promise((done) => hook.on("exit", (_c, s) => done(s)));
  const script = resolve(import.meta.dirname, "pre-push-watchdog.mjs");
  const watchdog = spawn("node", [script, directory, String(hook.pid)], {
    env: { ...process.env, PRE_PUSH_BUDGET_SECONDS: "1" },
  });
  let stderr = "";
  watchdog.stderr.on("data", (chunk) => (stderr += chunk));
  assert.equal(await exited, "SIGTERM");
  assert.match(
    stderr,
    /(passed 1s|hard ceiling of 3s) and still runs: slow-step \d+s/,
  );
  watchdog.kill();
});

test("a bad budget stops nothing", async () => {
  const { spawnSync } = await import("node:child_process");
  const { resolve } = await import("node:path");
  const script = resolve(import.meta.dirname, "pre-push-watchdog.mjs");
  const result = spawnSync("node", [script, "/nonexistent", "1"], {
    env: { ...process.env, PRE_PUSH_BUDGET_SECONDS: "abc" },
    encoding: "utf8",
    timeout: 5000,
  });
  assert.equal(result.status, 0);
  assert.match(result.stderr, /must be a positive number/);
});
