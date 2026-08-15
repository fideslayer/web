import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const packageJson = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url)),
);
const viteConfig = await readFile(
  new URL("../vite.start-smoke.config.ts", import.meta.url),
  "utf8",
);
const smokeRoute = await readFile(
  new URL("../src/start-smoke/routes/start-smoke.tsx", import.meta.url),
  "utf8",
);
const gitignore = await readFile(
  new URL("../.gitignore", import.meta.url),
  "utf8",
);

describe("TanStack Start smoke boundary", () => {
  it("keeps the current Vite entry point and exposes isolated Start scripts", () => {
    expect(packageJson.scripts.dev).toBe("vite");
    expect(packageJson.scripts.build).toBe("tsc -b && vite build");
    expect(packageJson.scripts["dev:start-smoke"]).toBe(
      "vite --config vite.start-smoke.config.ts",
    );
    expect(packageJson.scripts["build:start-smoke"]).toBe(
      "vite build --config vite.start-smoke.config.ts",
    );
  });

  it("configures Start for its dedicated route tree", () => {
    expect(packageJson.dependencies["@tanstack/react-start"]).toBe("1.129.9");
    expect(packageJson.dependencies["@tanstack/react-router"]).toBe("1.129.9");
    expect(viteConfig).toContain('from "@tanstack/react-start/plugin/vite"');
    expect(viteConfig).toContain("tanstackStart");
    expect(viteConfig).toContain("customViteReactPlugin: true");
    expect(viteConfig).toContain('srcDirectory: "./src/start-smoke"');
  });

  it("provides a visible non-critical smoke route", () => {
    expect(smokeRoute).toContain('createFileRoute("/start-smoke")');
    expect(smokeRoute).toContain(
      'const smokeMessage = "TanStack Start smoke route"',
    );
    expect(smokeRoute).toContain("<main>{smokeMessage}</main>");
  });

  it("keeps generated Start build output out of version control", () => {
    expect(gitignore).toContain("/.nitro/");
    expect(gitignore).toContain("/.output/");
    expect(gitignore).toContain("/.tanstack/");
  });
});
