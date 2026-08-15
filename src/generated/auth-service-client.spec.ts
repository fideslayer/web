import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("Auth Service workspace client", () => {
  it("uses the public workspace proxy instead of the Registry API proxy", async () => {
    const source = await readFile(
      new URL("auth-service-client.ts", import.meta.url),
      "utf8",
    );

    expect(source).toContain("baseUrl: `${apiBaseUrl}/auth`");
    expect(source).not.toContain("baseUrl: `${apiBaseUrl}/api`");

    const nginxConfig = await readFile(
      new URL("../../nginx.conf", import.meta.url),
      "utf8",
    );
    expect(nginxConfig).toContain(
      "location = /auth/v1/workspaces {\n        proxy_pass http://auth-service:8788/v1/workspaces;",
    );
    expect(nginxConfig).toContain(
      "location ~ ^/auth/v1/workspaces/(.+)$ {\n        proxy_pass http://auth-service:8788/v1/workspaces/$1;",
    );
    expect(nginxConfig).not.toContain("location /auth/");
  });
});
