import { expect, test } from "vitest";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import config from "../next.config.mjs";

test("standalone output is rooted at this checkout, not an enclosing lockfile", () => {
  expect(config.output).toBe("standalone");
  expect(config.outputFileTracingRoot).toBe(
    dirname(fileURLToPath(new URL("../next.config.mjs", import.meta.url))),
  );
});
