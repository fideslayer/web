import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "vitest";

test("standalone production image includes public assets beside Next static chunks", () => {
  const dockerfile = readFileSync(
    new URL("../../Dockerfile", import.meta.url),
    "utf8",
  );
  const runtime = dockerfile.slice(dockerfile.lastIndexOf("FROM "));
  assert.match(runtime, /COPY --from=build \/src\/public \.\/public/);
  assert.match(
    runtime,
    /COPY --from=build \/src\/\.next\/static \.\/\.next\/static/,
  );
  assert.ok(
    existsSync(
      new URL(
        "../../assets/logos/fideslayer-mark-small-currentcolor.svg",
        import.meta.url,
      ),
    ),
  );
});
