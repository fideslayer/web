#!/usr/bin/env node
// Stops the pre-push hook instead of letting it run past its limits.
// Usage: pre-push-watchdog.mjs <running-dir> <hook-pid>. Each file in the running dir is
// named after a step and holds the epoch second the step began.
//   - At the budget: names the running steps and stops the hook, unless the host is loaded.
//   - At the hard ceiling (3x budget): stops the hook even on a loaded host.
import { readdirSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { availableParallelism, loadavg } from "node:os";
import { defaultBudgetSeconds } from "./pre-push-budget.mjs";

export const ceilingFactor = 3;
const aliveSeconds = 30;

function runningTable(running, now) {
  return (
    running
      .map((step) => ({ name: step.name, seconds: now - step.started }))
      .sort((left, right) => right.seconds - left.seconds)
      .map((step) => step.name + " " + step.seconds + "s")
      .join(", ") || "none"
  );
}

// The same shared-host rule as the end guard: load above the core count only warns,
// until the hard ceiling, which no load excuses.
export function watchdogReport({
  running,
  now,
  budget,
  load,
  cores,
  atCeiling = false,
}) {
  const table = runningTable(running, now);
  if (atCeiling) {
    return {
      fail: true,
      text:
        "pre-push hit the hard ceiling of " +
        budget * ceilingFactor +
        "s and still runs: " +
        table,
    };
  }
  const overloaded = load > cores;
  const base = "pre-push passed " + budget + "s and still runs: " + table;
  return {
    fail: !overloaded,
    text: overloaded
      ? "pre-push warning: " +
        base +
        "; load " +
        load +
        " on " +
        cores +
        " cores"
      : base,
  };
}

function readRunning(directory) {
  return readdirSync(directory).map((name) => ({
    name,
    started: Number(readFileSync(join(directory, name), "utf8")),
  }));
}

function main() {
  const [directory, hookPid] = process.argv.slice(2);
  const budget = Number(
    process.env.PRE_PUSH_BUDGET_SECONDS ?? defaultBudgetSeconds,
  );
  if (!Number.isFinite(budget) || budget <= 0) {
    console.error(
      "pre-push watchdog: PRE_PUSH_BUDGET_SECONDS must be a positive number",
    );
    return;
  }
  const timers = [];
  let stopped = false;
  const stop = (text) => {
    if (stopped) return;
    stopped = true;
    console.error(text);
    for (const timer of timers) clearTimeout(timer);
    try {
      process.kill(Number(hookPid), "SIGTERM");
    } catch {
      // The hook already ended.
    }
  };
  const report = (atCeiling) =>
    watchdogReport({
      running: readRunning(directory),
      now: Math.floor(Date.now() / 1000),
      budget,
      load: loadavg()[1],
      cores: availableParallelism(),
      atCeiling,
    });
  timers.push(
    setTimeout(() => {
      const result = report(false);
      if (result.fail) stop(result.text);
      else console.error(result.text);
    }, budget * 1000),
    setTimeout(() => stop(report(true).text), budget * ceilingFactor * 1000),
  );
  // The hook ended: nothing left to watch.
  const alive = setInterval(() => {
    try {
      process.kill(Number(hookPid), 0);
    } catch {
      clearInterval(alive);
      for (const timer of timers) clearTimeout(timer);
    }
  }, aliveSeconds * 1000);
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
