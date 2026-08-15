import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const packageJson = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url)),
);
const viteConfig = await readFile(
  new URL("../vite.start-migration.config.ts", import.meta.url),
  "utf8",
);
const migrationRoute = await readFile(
  new URL("../src/start-migration/routes/start-migration.tsx", import.meta.url),
  "utf8",
);
const gitignore = await readFile(
  new URL("../.gitignore", import.meta.url),
  "utf8",
);

describe("TanStack Start migration boundary", () => {
  it("keeps the current Vite entry point and exposes isolated Start scripts", () => {
    expect(packageJson.scripts.dev).toBe("vite");
    expect(packageJson.scripts.build).toBe("tsc -b && vite build");
    expect(packageJson.scripts["dev:start-migration"]).toBe(
      "vite --config vite.start-migration.config.ts",
    );
    expect(packageJson.scripts["build:start-migration"]).toBe(
      "vite build --config vite.start-migration.config.ts",
    );
  });

  it("configures Start for its dedicated route tree", () => {
    expect(packageJson.dependencies["@tanstack/react-start"]).toBe("1.129.9");
    expect(packageJson.dependencies["@tanstack/react-router"]).toBe("1.129.9");
    expect(viteConfig).toContain('from "@tanstack/react-start/plugin/vite"');
    expect(viteConfig).toContain("tanstackStart");
    expect(viteConfig).toContain("customViteReactPlugin: true");
    expect(viteConfig).toContain('srcDirectory: "./src/start-migration"');
  });

  it("provides a visible non-critical migration route", () => {
    expect(migrationRoute).toContain('createFileRoute("/start-migration")');
    expect(migrationRoute).toContain(
      'const migrationMessage = "TanStack Start migration route"',
    );
    expect(migrationRoute).toContain("<main>{migrationMessage}</main>");
  });

  it("keeps generated Start build output out of version control", () => {
    expect(gitignore).toContain("/.nitro/");
    expect(gitignore).toContain("/.output/");
    expect(gitignore).toContain("/.tanstack/");
  });
});
