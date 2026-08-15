import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const source = (path) =>
  readFile(new URL(`../${path}`, import.meta.url), "utf8");

describe("React Router framework foundation", () => {
  it("runs in SPA framework mode through the React Router Vite plugin", async () => {
    const [packageJson, config, viteConfig] = await Promise.all([
      source("package.json").then(JSON.parse),
      source("react-router.config.ts"),
      source("vite.config.ts"),
    ]);

    expect(packageJson.devDependencies["@react-router/dev"]).toBeDefined();
    expect(config).toMatch(/ssr:\s*false/);
    expect(viteConfig).toContain('from "@react-router/dev/vite"');
    expect(viteConfig).toContain("reactRouter()");
  });

  it("keeps application providers above framework-routed content", async () => {
    const [app, authenticatedApp, root] = await Promise.all([
      source("src/App.tsx"),
      source("src/auth/AuthenticatedApp.tsx"),
      source("src/root.tsx"),
    ]);

    expect(app).toContain("<Outlet />");
    expect(authenticatedApp).toContain("<Outlet />");
    expect(root).toContain("<App />");
    expect(root).toContain("<title>FidesLayer</title>");
  });

  it("preserves the existing route tree behind a framework route adapter", async () => {
    const [routes, adapter, router] = await Promise.all([
      source("src/routes.ts"),
      source("src/routes/legacy-router.tsx"),
      source("src/app/router.tsx"),
    ]);

    expect(routes).toContain('route("*", "routes/legacy-router.tsx")');
    expect(adapter).toContain("useRoutes");
    expect(router).toContain("legacyRoutes");
  });
});
