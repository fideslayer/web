import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
  copyFile,
  chmod,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "vitest";

const scriptUrl = new URL("./in-pinned-browser.sh", import.meta.url);

// Runs the host path of the script in a fresh checkout with a fake docker. `nest` adds directory levels above the
// checkout, which changes its depth. Returns the cache folder it mounts.
async function cacheFolderFor(lockfile, cacheHome, nest = 0) {
  const top = await mkdtemp(join(tmpdir(), "pinned-checkout-"));
  const root = join(top, ...Array(nest).fill("nested"), "checkout");
  const bin = join(top, "bin");
  const log = join(root, "docker.log");
  await mkdir(root, { recursive: true });
  // The script reads the git common dir, so the fake checkout must be a real repo.
  execFileSync("git", ["init", "-q", root]);
  await mkdir(join(root, "scripts"), { recursive: true });
  await mkdir(join(root, "design-system"), { recursive: true });
  await mkdir(bin, { recursive: true });
  await copyFile(scriptUrl, join(root, "scripts", "in-pinned-browser.sh"));
  await writeFile(join(root, "pnpm-lock.yaml"), lockfile);
  await writeFile(
    join(root, "design-system", "pnpm-lock.yaml"),
    "design-system\n",
  );
  // Fake docker: `info` succeeds, and `run` logs each argument on its own line.
  const fake = join(bin, "docker");
  await writeFile(
    fake,
    `#!/bin/sh\n[ "$1" = info ] && exit 0\nfor a in "$@"; do printf '%s\\n' "$a"; done >> "${log}"\n`,
  );
  await chmod(fake, 0o755);
  try {
    execFileSync(
      "sh",
      [join(root, "scripts", "in-pinned-browser.sh"), "true"],
      {
        env: {
          ...process.env,
          PATH: `${bin}:${process.env.PATH}`,
          XDG_CACHE_HOME: cacheHome,
          PINNED_BROWSER: "",
        },
      },
    );
    const mounts = await readFile(log, "utf8");
    const match = mounts.match(/^(\S+\/pinned-\d+-\d+)\/node_modules:/m);
    assert.ok(match, `no node_modules mount logged:\n${mounts}`);
    return match[1];
  } finally {
    await rm(top, { recursive: true, force: true });
  }
}

test("pinned browser cache is keyed by lockfile, not checkout path", async () => {
  const cacheHome = await mkdtemp(join(tmpdir(), "pinned-cache-"));
  try {
    const first = await cacheFolderFor("lockfileVersion: 9\n", cacheHome);
    const clone = await cacheFolderFor("lockfileVersion: 9\n", cacheHome);
    const other = await cacheFolderFor("lockfileVersion: 10\n", cacheHome);
    const deeper = await cacheFolderFor("lockfileVersion: 9\n", cacheHome, 2);

    assert.equal(clone, first, "same lockfiles must share one cache folder");
    assert.notEqual(
      other,
      first,
      "changed lockfile must use a new cache folder",
    );
    assert.notEqual(
      deeper,
      first,
      "same lockfiles at another depth must use a new cache folder",
    );
    assert.ok(first.startsWith(join(cacheHome, "fideslayer-web")), first);
  } finally {
    await rm(cacheHome, { recursive: true, force: true });
  }
}, 60_000);
