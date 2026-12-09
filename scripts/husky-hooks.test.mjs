import assert from "node:assert/strict";
import {
  readFileSync,
  realpathSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "vitest";

const webRoot = resolve(import.meta.dirname, "..");

function hook(name) {
  return readFileSync(resolve(webRoot, ".husky", name), "utf8");
}

test("pre-commit gives staged source files fast local lint feedback", () => {
  const preCommit = hook("pre-commit");
  const packageJson = JSON.parse(
    readFileSync(resolve(webRoot, "package.json"), "utf8"),
  );

  const knip = JSON.parse(readFileSync(resolve(webRoot, "knip.json"), "utf8"));

  assert.deepEqual(knip.entry, [
    "lint-staged.pre-commit.config.mjs",
    "scripts/pre-push-budget.mjs",
    "scripts/pre-push-watchdog.mjs",
    "scripts/pre-push-scope.mjs",
    "src/agent/thread-reload-fixture.tsx",
  ]);
  assert.match(preCommit, /linecheck on staged source files/);
  assert.match(
    preCommit,
    /pnpm exec lint-staged --config lint-staged\.pre-commit\.config\.mjs/,
  );
  assert.doesNotMatch(preCommit, /--diff=/);
  assert.deepEqual(
    packageJson["lint-staged"]["*.{css,js,mjs,ts,tsx,jsx,json,yaml,yml,md}"],
    ["prettier --check"],
  );
  assert.equal(
    readFileSync(resolve(webRoot, "lint-staged.pre-commit.config.mjs"), "utf8"),
    `export default {\n  "*.{js,mjs,ts,tsx,jsx}": ["eslint"],\n  "*.css": ["stylelint"],\n  "*.{css,js,mjs,ts,tsx,jsx,json,yaml,yml,md}": ["prettier --write"],\n};\n`,
  );
});

test("pre-push validates the complete ESLint configuration", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /Running complete ESLint validation/);
  assert.match(prePush, /pnpm lint/);
});

test("browser interaction coverage runs in the nightly workflow, not the hook", () => {
  const nightly = readFileSync(
    resolve(webRoot, ".github/workflows/nightly-checks.yml"),
    "utf8",
  );

  assert.match(nightly, /pnpm test:browser:coverage/);
  assert.doesNotMatch(hook("pre-push"), /test:browser:coverage/);
});

test("pre-push rejects modified and untracked route and component screenshots", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /git status --porcelain/);
  assert.match(prePush, /:\(glob\)src\/\*\*\/screenshots\/\*\.png/);
  assert.match(prePush, /:\(glob\)app\/\*\*\/screenshots\/\*\.png/);
  assert.doesNotMatch(prePush, /git diff --quiet HEAD -- ':\(glob\)/);
});

test("screenshot guard executes against modified, staged, and untracked PNGs", () => {
  const directory = realpathSync(
    mkdtempSync(join(tmpdir(), "route-screenshot-guard-")),
  );
  // Git hooks export repository selectors; cwd alone does not isolate Git.
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
  );
  const git = (...args) =>
    execFileSync("git", args, { cwd: directory, env: environment });
  const guard = hook("pre-push")
    .split("dirty_screenshots=")[1]
    .split("# Gzip budgets")[0];
  try {
    git("init", "--quiet");
    assert.equal(
      git("rev-parse", "--absolute-git-dir").toString().trim(),
      join(directory, ".git"),
    );
    git("config", "user.email", "test@example.test");
    git("config", "user.name", "Screenshot guard test");
    for (const scope of [
      "app/workspace/[workspaceName]/systems/[systemId]",
      "src/components/Example",
      "src/app/dynamic-dashboard/plugins/clock",
      "src/agent",
    ]) {
      const folder = join(directory, scope, "screenshots");
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, "default.desktop.png"), "baseline");
    }
    git("add", ".");
    git("commit", "--quiet", "-m", "fixture");
    const run = () =>
      spawnSync("sh", ["-c", `set -eu\ndirty_screenshots=${guard}`], {
        cwd: directory,
        env: environment,
        encoding: "utf8",
      });
    assert.equal(run().status, 0);
    for (const scope of [
      "app/workspace/[workspaceName]/systems/[systemId]",
      "src/components/Example",
      "src/app/dynamic-dashboard/plugins/clock",
      "src/agent",
    ]) {
      const file = join(directory, scope, "screenshots/default.desktop.png");
      writeFileSync(file, "changed");
      assert.equal(run().status, 1, `modified ${scope}`);
      git("add", ".");
      assert.equal(run().status, 1, `staged ${scope}`);
      git("reset", "--hard", "HEAD");
      const untracked = join(directory, scope, "screenshots/new.mobile.png");
      writeFileSync(untracked, "new");
      assert.equal(run().status, 1, `untracked ${scope}`);
      rmSync(untracked);
    }
    assert.equal(run().status, 0);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 60_000); // Spawns git and sh repeatedly; 5 s is too short under host load.

test("pre-push budget guard passes an in-budget run", () => {
  // The over-budget verdict depends on host load, so pre-push-budget.test.mjs covers it.
  const directory = mkdtempSync(join(tmpdir(), "pre-push-budget-"));
  const log = join(directory, "steps.log");
  writeFileSync(log, "120 lint\n80 vitest\n30 knip\n");
  const guard = resolve(webRoot, "scripts", "pre-push-budget.mjs");
  const run = (elapsed, budget) =>
    spawnSync(process.execPath, [guard, log, String(elapsed)], {
      encoding: "utf8",
      env: { ...process.env, PRE_PUSH_BUDGET_SECONDS: String(budget) },
    });
  try {
    const inside = run(600, 600);
    assert.equal(inside.status, 0);
    assert.match(inside.stdout, /pre-push took 600s, budget 600s/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("pre-push runs the budget guard last with the wall-clock elapsed time", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /scripts\/pre-push-budget\.mjs/);
  assert.match(prePush, /hook_started=\$\(date \+%s\)/);
  assert.doesNotMatch(prePush, /\bno-verify\b/);
  assert.ok(
    prePush
      .trimEnd()
      .endsWith('node scripts/pre-push-budget.mjs "$timing_log" "$elapsed"'),
    "budget guard must be the last command",
  );
});

test("pre-push builds with its own tsconfig and restores it after the run", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /export NEXT_TSCONFIG_PATH=tsconfig\.next\.json/);
  assert.match(
    prePush,
    /git checkout -q -- next-env\.d\.ts tsconfig\.json tsconfig\.next\.json/,
  );
  // The restore runs in the exit trap, so a failed or killed run restores too.
  assert.match(prePush, /trap '.*restore_generated.*' EXIT/);
});

test("pre-push starts the budget watchdog and marks every running step", () => {
  const prePush = hook("pre-push");

  assert.match(
    prePush,
    /node scripts\/pre-push-watchdog\.mjs "\$running_dir" "\$\$" &/,
  );
  assert.match(prePush, /trap 'exit 143' TERM/);
  assert.equal((prePush.match(/>"\$running_dir\/\$name"/g) ?? []).length, 2);
});

test("the pinned browser container receives the pre-push screenshot filters", () => {
  const wrapper = readFileSync(
    resolve(webRoot, "scripts/in-pinned-browser.sh"),
    "utf8",
  );

  assert.match(
    wrapper,
    /-e SCREENSHOT_ROUTE_OUTPUTS -e SCREENSHOT_STORY_IMPORT_PATHS/,
  );
});

test("concurrent pinned containers install under one lock", () => {
  const wrapper = readFileSync(
    resolve(webRoot, "scripts/in-pinned-browser.sh"),
    "utf8",
  );

  assert.match(wrapper, /flock 9/);
  assert.match(wrapper, /flock -u 9/);
});

test("pre-push lints changed CSS with stylelint and no longer runs lint-staged", () => {
  const prePush = hook("pre-push");

  assert.match(prePush, /start_check stylelint stylelint_changed/);
  assert.match(prePush, /xargs pnpm exec stylelint/);
  assert.doesNotMatch(prePush, /exec lint-staged/);
});
