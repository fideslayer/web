import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("Next.js static assets", () => {
  it("uses the Next.js server instead of SPA asset fallback", async () => {
    const dockerfile = await readFile(
      new URL("../../Dockerfile", import.meta.url),
      "utf8",
    );

    expect(dockerfile).toContain("pnpm build:next");
    expect(dockerfile).toContain("/src/.next/standalone");
    expect(dockerfile).toContain('CMD ["node", "server.js"]');
    expect(dockerfile).not.toContain("nginx:mainline-alpine");
  });
});
