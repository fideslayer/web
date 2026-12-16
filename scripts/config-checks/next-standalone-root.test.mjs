import { expect, test } from "vitest";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import config from "../../next.config.mjs";

test("PostHog ingest is proxied same-origin, most specific rewrite first", async () => {
  const rewrites = await config.rewrites();
  const ingest = rewrites.filter((rule) => rule.source.startsWith("/ingest"));

  expect(ingest.map((rule) => rule.source)).toEqual([
    "/ingest/static/:path*",
    "/ingest/array/:path*",
    "/ingest/:path*",
  ]);
  expect(ingest.map((rule) => rule.destination)).toEqual([
    "https://eu-assets.i.posthog.com/static/:path*",
    "https://eu-assets.i.posthog.com/array/:path*",
    "https://eu.i.posthog.com/:path*",
  ]);
  expect(config.skipTrailingSlashRedirect).toBe(true);
});

test("standalone output is rooted at this checkout, not an enclosing lockfile", () => {
  expect(config.output).toBe("standalone");
  expect(config.outputFileTracingRoot).toBe(
    dirname(fileURLToPath(new URL("../../next.config.mjs", import.meta.url))),
  );
});
