// Installs the pinned linecheck release binary into node_modules/.bin, so `pnpm exec linecheck`
// (the pre-commit hook) finds it. linecheck is not on npm, so the release archive is the source.
// The archive hashes are pinned here, so a changed release cannot pass unnoticed.
// A failed download only warns: installs without GitHub access still succeed, and the
// pre-commit hook then fails on its own when it runs.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const TAG = "v1.2.2";
const TARGETS = {
  "darwin-arm64": {
    target: "aarch64-apple-darwin",
    sha256: "56aae6c563cdf9acfd36c875076ab8a1a10dab9e38c78b6b334c54b33633e916",
  },
  "darwin-x64": {
    target: "x86_64-apple-darwin",
    sha256: "e55051e2310701b9c54372660a8ed192fc09c10a70a50b13e5278aacbab1cf5c",
  },
  "linux-arm64": {
    target: "aarch64-unknown-linux-gnu",
    sha256: "f7bf960adccea0ebac2647d9f60bac046fc693e1477477cbfc6bffaa042b4233",
  },
  "linux-x64": {
    target: "x86_64-unknown-linux-gnu",
    sha256: "12814fe7126a4f35924d933ad7c8f126066fde64d0b79717e92a60371d3d286b",
  },
};

const pinned = TARGETS[`${process.platform}-${process.arch}`];
if (!pinned) {
  console.warn(
    `linecheck: no pinned binary for ${process.platform}-${process.arch}; the pre-commit hook will fail.`,
  );
  process.exit(0);
}
const { target, sha256 } = pinned;

const bin = join("node_modules", ".bin", "linecheck");
const work = join("node_modules", ".cache", "linecheck");
const marker = join(work, "installed");
const binHash = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");

// Fast path: the same release is installed and the binary is unchanged since.
if (existsSync(bin) && existsSync(marker)) {
  const [tag, recorded] = readFileSync(marker, "utf8").split(" ");
  if (tag === `${TAG}-${target}` && recorded === binHash(bin)) process.exit(0);
}

const archive = `linecheck-${TAG}-${target}.tar.gz`;
const url = `https://github.com/tupe12334/linecheck/releases/download/${TAG}/${archive}`;

try {
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`HTTP ${String(res.status)}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== sha256) throw new Error(`checksum mismatch for ${archive}`);

  const archivePath = join(work, archive);
  writeFileSync(archivePath, bytes);
  execFileSync("tar", ["xzf", archivePath, "-C", work]);
  mkdirSync(join("node_modules", ".bin"), { recursive: true });
  copyFileSync(join(work, `linecheck-${TAG}-${target}`, "linecheck"), bin);
  chmodSync(bin, 0o755);
  writeFileSync(marker, `${TAG}-${target} ${binHash(bin)}`);
  console.log(`linecheck ${TAG} installed at ${bin}`);
} catch (error) {
  console.warn(
    `linecheck: not installed (${String(error)}); the pre-commit hook will fail until it is.`,
  );
}
