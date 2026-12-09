import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, test } from "vitest";

const wrapper = fileURLToPath(new URL("in-pinned-browser.sh", import.meta.url));
const temps = [];

afterEach(() => {
  for (const directory of temps.splice(0))
    rmSync(directory, { recursive: true, force: true });
});

// Runs the wrapper with a fake docker that records the cache folders it saw and exits with `status`.
function runWrapper(status, prepare) {
  const home = mkdtempSync(join(tmpdir(), "pinned-cleanup-"));
  temps.push(home);
  const base = join(home, "fideslayer-web");
  const bin = join(home, "bin");
  mkdirSync(base, { recursive: true });
  mkdirSync(bin);
  writeFileSync(
    join(bin, "docker"),
    `#!/bin/sh\n[ "$1" = run ] || exit 0\nls "${base}" > "${home}/seen"\nexit ${status}\n`,
  );
  chmodSync(join(bin, "docker"), 0o755);
  prepare?.(base);
  const result = spawnSync("sh", [wrapper, "true"], {
    env: {
      ...process.env,
      XDG_CACHE_HOME: home,
      PATH: `${bin}:${process.env.PATH}`,
    },
    encoding: "utf8",
  });
  const left = readdirSync(base).filter((name) =>
    name.startsWith("screenshots-"),
  );
  return {
    home,
    base,
    result,
    left,
    seen: readFileSync(join(home, "seen"), "utf8"),
  };
}

function oldFolder(base, name) {
  const directory = join(base, name);
  mkdirSync(directory);
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  utimesSync(directory, twoHoursAgo, twoHoursAgo);
  return directory;
}

test("the run folder exists during the run and is gone after success and failure", () => {
  for (const status of [0, 3]) {
    const { result, left, seen } = runWrapper(status);
    assert.equal(result.status, status, result.stderr);
    assert.match(seen, /screenshots-\d+/);
    assert.deepEqual(left, []);
  }
});

test("old folders that no live process holds are pruned at start", () => {
  let user;
  const { base, left } = runWrapper(0, (cacheBase) => {
    // A wrapper without holders: only its docker run names the folder.
    const used = oldFolder(cacheBase, "screenshots-4");
    user = spawn("sh", ["-c", "sleep 30; :", "sh", `${used}/node_modules`]);
    oldFolder(cacheBase, "screenshots-1");
    const held = oldFolder(cacheBase, "screenshots-2");
    mkdirSync(join(held, ".holders"));
    writeFileSync(join(held, ".holders", String(process.pid)), "");
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    utimesSync(held, twoHoursAgo, twoHoursAgo);
    mkdirSync(join(cacheBase, "screenshots-3"));
  });
  user.kill();
  assert.deepEqual(left.toSorted(), [
    "screenshots-2",
    "screenshots-3",
    "screenshots-4",
  ]);
  assert.ok(existsSync(join(base, "pnpm-store")));
});
