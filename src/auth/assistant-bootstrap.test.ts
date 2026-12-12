import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { claimAssistantBootstrap } from "./assistant-bootstrap";

const consent = { error: "consent_required" };
beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

test("claims only one consent bootstrap across callback and reload", () => {
  expect(claimAssistantBootstrap(consent, "subject", "mcp")).toBe(true);
  expect(claimAssistantBootstrap(consent, "subject", "mcp")).toBe(false);
  expect(claimAssistantBootstrap(consent, "subject", "mcp")).toBe(false);
});

test.each([
  null,
  { error: "access_denied" },
  { error: "login_required" },
  new Error("offline"),
])("does not automatically retry other failures: %j", (error) =>
  expect(claimAssistantBootstrap(error, "subject", "mcp")).toBe(false),
);

test("requires authenticated identity and configured audience", () => {
  expect(claimAssistantBootstrap(consent, undefined, "mcp")).toBe(false);
  expect(claimAssistantBootstrap(consent, "subject", undefined)).toBe(false);
});

test("fails closed when storage cannot persist the redirect bound", () => {
  vi.stubGlobal("sessionStorage", {
    getItem: () => {
      throw new Error("Storage blocked");
    },
  });
  expect(claimAssistantBootstrap(consent, "subject", "mcp")).toBe(false);
});

test("retains the bound when switching identities or audiences and back", () => {
  expect(claimAssistantBootstrap(consent, "first", "mcp")).toBe(true);
  expect(claimAssistantBootstrap(consent, "second", "mcp")).toBe(true);
  expect(claimAssistantBootstrap(consent, "first", "different-mcp")).toBe(true);
  expect(claimAssistantBootstrap(consent, "first", "mcp")).toBe(false);
});

test("fails closed when storage writes fail", () => {
  vi.stubGlobal("sessionStorage", {
    getItem: () => null,
    setItem: () => {
      throw new Error("Quota exceeded");
    },
  });
  expect(claimAssistantBootstrap(consent, "subject", "mcp")).toBe(false);
});
