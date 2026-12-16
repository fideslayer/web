import { describe, expect, it } from "vitest";
import { readRuntimeClientConfig, runtimeConfigScript } from "./runtime-config";

describe("runtime client config", () => {
  it("reads allowlisted names and ignores secrets and blanks", () => {
    expect(
      readRuntimeClientConfig({
        VITE_API_ORIGIN: "http://api:8787",
        NEXT_PUBLIC_VITE_AUTH0_DOMAIN: "tenant.example",
        VITE_POSTHOG_KEY: " ",
        DATABASE_URL: "postgres://secret",
      }),
    ).toEqual({
      VITE_API_ORIGIN: "http://api:8787",
      VITE_AUTH0_DOMAIN: "tenant.example",
    });
  });

  it("escapes values that could close the script element", () => {
    const script = runtimeConfigScript({ VITE_APP_VERSION: "</script>" });
    expect(script).not.toContain("</script>");
    expect(script).toBe(
      'window.__FL_CONFIG__={"VITE_APP_VERSION":"\\u003c/script>"};\n',
    );
  });
});
