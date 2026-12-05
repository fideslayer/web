import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const sourceRoot = fileURLToPath(new URL("../..", import.meta.url));

async function source(path: string) {
  return readFile(new URL(path, `file://${sourceRoot}/`), "utf8");
}

// Joins every area file of the English catalog so the text check sees all keys.
async function englishTranslations() {
  const directory = new URL("i18n/locales/en/", `file://${sourceRoot}/`);
  const files = (await readdir(directory)).filter((file) =>
    file.endsWith(".json"),
  );
  const texts = await Promise.all(
    files.map((file) => readFile(new URL(file, directory), "utf8")),
  );
  return texts.join("\n");
}

describe("AuthCallbackStatus", () => {
  it("explains the secure callback without exposing callback parameters", async () => {
    const component = await source("auth/callback/AuthCallbackStatus.tsx");
    const translations = await englishTranslations();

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
