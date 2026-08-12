import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const sourceRoot = fileURLToPath(new URL("../..", import.meta.url));

async function source(path: string) {
  return readFile(new URL(path, `file://${sourceRoot}/`), "utf8");
}

describe("AuthCallbackStatus", () => {
  it("explains the secure callback without exposing callback parameters", async () => {
    const component = await source("auth/callback/AuthCallbackStatus.tsx");
    const translations = await source(
      "auth/callback/auth-callback.translation.ts",
    );

    expect(component).toContain('role="status"');
    expect(component).toContain('aria-live="polite"');
    expect(component).toContain('className="auth-callback-progress"');
    expect(component).toContain('className="auth-callback-progress-track"');
    expect(component).toContain('className="auth-callback-step-indicator"');
    expect(component).not.toMatch(/location\.(search|href)|URLSearchParams/);
    expect(component).not.toContain("code=");
    expect(translations).toContain("app.auth.callback.privacy");
    expect(translations).toContain("app.auth.callback.step.verifyIdentity");
    expect(translations).toContain("app.auth.callback.step.establishSession");
    expect(translations).toContain("app.auth.callback.step.openWorkspace");
  });
});
