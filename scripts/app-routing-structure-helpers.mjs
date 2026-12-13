import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
export const root = new URL("..", import.meta.url).pathname;
export const sourceDirectory = join(root, "src");
export function read(path) {
  // Paths are test-controlled literals resolved under src.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFileSync(join(sourceDirectory, path), "utf8");
}

export function assertFile(path) {
  assert.doesNotThrow(
    () => statSync(join(sourceDirectory, path)),
    `${path} should exist`,
  );
}

export function assertTopFile(path) {
  assert.doesNotThrow(
    () => statSync(join(root, path)),
    `${path} should exist`,
  );
}

export function assertDirectory(path) {
  assert.equal(
    statSync(join(sourceDirectory, path)).isDirectory(),
    true,
    `${path} should be a directory`,
  );
}
