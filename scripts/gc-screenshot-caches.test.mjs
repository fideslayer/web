import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, test } from "vitest";

const script = fileURLToPath(new URL("./gc-screenshot-caches.sh", import.meta.url));
const hasFlock = (() => {
  try {
    execFileSync("flock", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();
let tmp;

beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "gc-cache-"));
});
afterEach(() => rmSync(tmp, { recursive: true, force: true }));

function cache(name, root, { age = false } = {}) {
  const dir = join(tmp, `screenshots-${name}`);
  mkdirSync(join(dir, "node_modules"), { recursive: true });
  if (root) writeFileSync(join(dir, ".root"), `${root}\n`);
  if (age)
    execFileSync("find", [
      dir,
      "-exec",
      "touch",
      "-t",
      "200001010000",
      "{}",
      "+",
    ]);
  return dir;
}
const lockHeld = (file) => {
  if (!existsSync(file)) return false;
  try {
    execFileSync("flock", ["-n", "-x", file, "true"], { stdio: "ignore" });
    return false;
  } catch {
    return true;
  }
};
const gc = (current, env = process.env) =>
  execFileSync("sh", [script, tmp, current], { env: { ...env } });

test("removes caches of missing checkouts and keeps live, current and recent ones", () => {
  const live = mkdtempSync(join(tmpdir(), "gc-root-"));
  try {
    const current = cache("current", join(tmp, "gone"));
    const gone = cache("gone", join(tmp, "gone"));
    const alive = cache("alive", live);
    const recent = cache("recent", null);
    mkdirSync(join(tmp, "pnpm-store"));
    gc(current);
    assert.ok(
      existsSync(current),
      "current cache stays even if its root is missing",
    );
    assert.ok(!existsSync(gone));
    assert.ok(existsSync(alive));
    assert.ok(existsSync(recent));
    assert.ok(existsSync(join(tmp, "pnpm-store")));
  } finally {
    rmSync(live, { recursive: true, force: true });
  }
});

test.skipIf(!hasFlock)(
  "removes old caches without a marker and skips locked caches",
  async () => {
    const current = cache("current", null);
    const old = cache("old", null, { age: true });
    const locked = cache("locked", join(tmp, "gone"));
    const holder = spawn("flock", ["-s", join(locked, ".lock"), "sleep", "30"]);
    try {
      // flock creates the file before it takes the lock: wait until the lock is really held.
      for (let i = 0; i < 50 && !lockHeld(join(locked, ".lock")); i++) {
        await new Promise((r) => setTimeout(r, 100));
      }
      gc(current);
      assert.ok(!existsSync(old));
      assert.ok(existsSync(locked));
    } finally {
      holder.kill();
    }
  },
);

test.skipIf(!hasFlock)("keeps an old cache when find fails", () => {
  const current = cache("current", null);
  const old = cache("old-findfail", null, { age: true });
  const bin = mkdtempSync(join(tmpdir(), "gc-bin-"));
  try {
    writeFileSync(join(bin, "find"), "#!/bin/sh\nexit 1\n", { mode: 0o755 });
    gc(current, { ...process.env, PATH: `${bin}:${process.env.PATH}` });
    assert.ok(existsSync(old), "a failed find must keep the cache");
  } finally {
    rmSync(bin, { recursive: true, force: true });
  }
});

test("keeps a cache whose checkout parent is missing (unmounted volume)", () => {
  const current = cache("current", null);
  const unmounted = cache("unmounted", join(tmp, "no-such-volume", "checkout"));
  gc(current);
  assert.ok(existsSync(unmounted), "a root under a missing parent must keep the cache");
});
