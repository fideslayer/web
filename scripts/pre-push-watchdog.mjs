#!/usr/bin/env node
// Stops the pre-push hook instead of letting it run past its limits.
// Usage: pre-push-watchdog.mjs <running-dir> <hook-pid>. Each file in the running dir is
// named after a step and holds the epoch second the step began.
//   - At the budget: names the running steps and stops the hook, unless the host is loaded.
//   - At the hard ceiling (3x budget): stops the hook even on a loaded host.
//   - A container the hook started that uses no CPU for 5 minutes: stops the hook as hung.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { availableParallelism, loadavg } from "node:os";
import { defaultBudgetSeconds } from "./pre-push-budget.mjs";

export const ceilingFactor = 3;
export const hungSeconds = 300;
const sampleSeconds = 30;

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

// cpuSamples: one total CPU percent per sample of the containers the hook started, oldest
// first. Hung means a full window of samples, all idle. No container gives no samples.
export function isHung(cpuSamples, { sampleEvery = sampleSeconds } = {}) {
  const needed = Math.ceil(hungSeconds / sampleEvery);
  const window = cpuSamples.slice(-needed);
  return window.length === needed && window.every((cpu) => cpu < 1);
}

function readRunning(directory) {
  return readdirSync(directory).map((name) => ({
    name,
    started: Number(readFileSync(join(directory, name), "utf8")),
  }));
}

// Lines of output, or null when docker fails or times out: a failed sample is not an idle one.
function docker(args) {
  try {
    return execFileSync("docker", args, { encoding: "utf8", timeout: 20000 })
      .split("\n")
      .filter(Boolean);
  } catch {
    return null;
  }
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
  const startedAt = Date.now();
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
  // ponytail: one idle check over the containers that mount this checkout; per-step CPU if it misfires.
  const samples = [];
  const sampler = setInterval(() => {
    try {
      process.kill(Number(hookPid), 0);
    } catch {
      // The hook ended: nothing left to watch.
      clearInterval(sampler);
      for (const timer of timers) clearTimeout(timer);
      return;
    }
    const ids = docker(["ps", "-q", "--filter", `volume=${process.cwd()}`]);
    if (ids === null) return;
    if (ids.length === 0) {
      samples.length = 0;
      return;
    }
    const stats = docker([
      "stats",
      "--no-stream",
      "--format",
      "{{.CPUPerc}}",
      ...ids,
    ]);
    if (stats === null) return;
    samples.push(
      stats.reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0),
    );
    if (isHung(samples)) {
      clearInterval(sampler);
      const now = Math.floor(Date.now() / 1000);
      const ran = Math.floor((Date.now() - startedAt) / 1000);
      stop(
        `pre-push hung: the containers of this checkout used no CPU for ${hungSeconds}s (run time ${ran}s); still runs: ${runningTable(readRunning(directory), now)}`,
      );
    }
  }, sampleSeconds * 1000);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
