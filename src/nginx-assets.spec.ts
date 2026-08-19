import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("nginx static assets", () => {
  it("returns 404 for a missing hashed asset instead of the SPA document", async () => {
    const nginxConfig = await readFile(
      new URL("../nginx.conf.template", import.meta.url),
      "utf8",
    );

    expect(nginxConfig).toContain(
      "location /assets/ {\n        try_files $uri =404;\n    }",
    );
  });
});
