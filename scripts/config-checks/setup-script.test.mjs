import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { afterEach, test } from "vitest";

const setupScript = resolve(import.meta.dirname, "../setup.sh");
const tools = ["git", "node", "pnpm"];
const dirs = [];

afterEach(() => {
  for (const dir of dirs.splice(0))
    fs.rmSync(dir, { recursive: true, force: true });
});

function findTool(name) {
  const dir = process.env.PATH.split(delimiter).find((entry) =>
    fs.existsSync(join(entry, name)),
  );
  return join(dir, name);
}

const SH = findTool("sh");

function makeFolder() {
  const dir = fs.mkdtempSync(join(tmpdir(), "setup-script-"));
  dirs.push(dir);
  fs.mkdirSync(join(dir, "scripts"));
  fs.copyFileSync(setupScript, join(dir, "scripts/setup.sh"));
  fs.writeFileSync(
    join(dir, ".env.example"),
    "VITE_AUTH0_CLIENT_ID=replace-with-auth0-spa-client-id\n",
  );
  const bin = join(dir, "bin");
  fs.mkdirSync(bin);
  for (const tool of ["sh", "dirname", "date", "cp", "grep"]) {
    fs.symlinkSync(findTool(tool), join(bin, tool));
  }
  const stub = (name, exitCode = 0) =>
    fs.writeFileSync(
      join(bin, name),
      `#!${SH}\necho "${name} $*" >> "${join(dir, "calls.log")}"\nexit ${exitCode}\n`,
      { mode: 0o755 },
    );
  return { dir, bin, stub };
}

function run(bin, dir) {
  return spawnSync(join(bin, "sh"), [join(dir, "scripts/setup.sh")], {
    env: { PATH: bin },
    encoding: "utf8",
  });
}

test("setup installs from the frozen lockfile and keeps an edited .env.local on a second run", () => {
  const { dir, bin, stub } = makeFolder();
  tools.forEach((tool) => stub(tool));

  const first = run(bin, dir);
  assert.equal(first.status, 0, first.stderr);
  assert.equal(
    fs.readFileSync(join(dir, ".env.local"), "utf8"),
    fs.readFileSync(join(dir, ".env.example"), "utf8"),
  );
  const calls = fs.readFileSync(join(dir, "calls.log"), "utf8");
  assert.match(calls, /^git submodule update --init$/m);
  assert.match(calls, /^pnpm install --frozen-lockfile$/m);

  fs.writeFileSync(join(dir, ".env.local"), "VITE_AUTH0_CLIENT_ID=mine\n");
  const second = run(bin, dir);
  assert.equal(second.status, 0, second.stderr);
  assert.equal(
    fs.readFileSync(join(dir, ".env.local"), "utf8"),
    "VITE_AUTH0_CLIENT_ID=mine\n",
  );
});

test("setup names each missing tool and stops", () => {
  for (const missing of tools) {
    const { dir, bin, stub } = makeFolder();
    tools.filter((tool) => tool !== missing).forEach((tool) => stub(tool));

    const result = run(bin, dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp(`${missing} is missing`));
    assert.match(result.stderr, /Run code: \d+-\d+/);
    assert.equal(fs.existsSync(join(dir, "calls.log")), false);
  }
});

test("setup fails when a step fails", () => {
  const pnpmCase = makeFolder();
  pnpmCase.stub("git");
  pnpmCase.stub("node");
  pnpmCase.stub("pnpm", 3);
  const pnpmRun = run(pnpmCase.bin, pnpmCase.dir);
  assert.equal(pnpmRun.status, 1);
  assert.match(pnpmRun.stderr, /dependencies could not be installed/);
  assert.equal(fs.existsSync(join(pnpmCase.dir, ".env.local")), false);

  const gitCase = makeFolder();
  gitCase.stub("git", 3);
  gitCase.stub("node");
  gitCase.stub("pnpm");
  const gitRun = run(gitCase.bin, gitCase.dir);
  assert.equal(gitRun.status, 1);
  assert.match(gitRun.stderr, /submodules could not be checked out/);

  const envCase = makeFolder();
  tools.forEach((tool) => envCase.stub(tool));
  fs.rmSync(join(envCase.dir, ".env.example"));
  const envRun = run(envCase.bin, envCase.dir);
  assert.equal(envRun.status, 1);
  assert.match(envRun.stderr, /could not make \.env\.local/);
});
