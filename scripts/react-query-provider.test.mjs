import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const sourceRoot = new URL("../src/", import.meta.url);

async function readSource(path) {
  return readFile(new URL(path, sourceRoot), "utf8");
}

test("the root mounts one shared TanStack Query client around the application", async () => {
  const main = await readSource("main.tsx");
  const queryClient = await readSource("app/queryClient.ts");

  assert.match(
    main,
    /QueryClientProvider/,
    "main should mount a QueryClientProvider",
  );
  assert.match(
    main,
    /client=\{queryClient\}/,
    "the root should use the shared query client",
  );
  assert.match(
    queryClient,
    /new QueryClient\(/,
    "the shared client should be constructed once",
  );
  assert.match(
    queryClient,
    /retry:/,
    "the shared client should define retry behavior",
  );
});
