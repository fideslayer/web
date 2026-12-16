// Installs the pinned linecheck release binary into node_modules/.bin, so `pnpm exec linecheck`
// (the pre-commit hook) finds it. linecheck is not on npm, so the release archive is the source.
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
  "darwin-arm64": "aarch64-apple-darwin",
  "darwin-x64": "x86_64-apple-darwin",
  "linux-arm64": "aarch64-unknown-linux-gnu",
  "linux-x64": "x86_64-unknown-linux-gnu",
};

const target = TARGETS[`${process.platform}-${process.arch}`];
if (!target) {
  console.warn(
    `linecheck: no pinned binary for ${process.platform}-${process.arch}; skipping.`,
  );
  process.exit(0);
}

const bin = join("node_modules", ".bin", "linecheck");
const work = join("node_modules", ".cache", "linecheck");
const marker = join(work, "installed");
// The release tag is the version: the binary's own --version can differ from it.
if (
  existsSync(bin) &&
  existsSync(marker) &&
  readFileSync(marker, "utf8") === `${TAG} ${target}`
) {
  process.exit(0);
}

const archive = `linecheck-${TAG}-${target}.tar.gz`;
const base = `https://github.com/tupe12334/linecheck/releases/download/${TAG}/${archive}`;
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

const [archiveRes, sumRes] = await Promise.all([
  fetch(base),
  fetch(`${base}.sha256`),
]);
if (!archiveRes.ok || !sumRes.ok)
  throw new Error(`linecheck: download failed for ${archive}`);
const bytes = Buffer.from(await archiveRes.arrayBuffer());
const expected = (await sumRes.text()).trim().split(/\s+/)[0];
const actual = createHash("sha256").update(bytes).digest("hex");
if (actual !== expected)
  throw new Error(`linecheck: checksum mismatch for ${archive}`);

const archivePath = join(work, archive);
writeFileSync(archivePath, bytes);
execFileSync("tar", ["xzf", archivePath, "-C", work]);
mkdirSync(join("node_modules", ".bin"), { recursive: true });
copyFileSync(join(work, `linecheck-${TAG}-${target}`, "linecheck"), bin);
chmodSync(bin, 0o755);
writeFileSync(marker, `${TAG} ${target}`);
console.log(`linecheck ${TAG} installed at ${bin}`);
