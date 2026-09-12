import { afterEach, describe, expect, it, vi } from "vitest";
import { copyRunHistoryUrl } from "./runHistoryShare";

const originalNavigator = globalThis.navigator;
const originalDocument = globalThis.document;

afterEach(() => {
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: originalNavigator,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: originalDocument,
  });
});

describe("copyRunHistoryUrl", () => {
  it("copies the URL via the Clipboard API when available", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { clipboard: { writeText } },
    });

    await expect(
      copyRunHistoryUrl("https://app.example/runs/history?page=2"),
    ).resolves.toBe("copied");
    expect(writeText).toHaveBeenCalledWith(
      "https://app.example/runs/history?page=2",
    );
  });

  it("falls back to execCommand when the Clipboard API rejects", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { clipboard: { writeText } },
    });
    const execCommand = vi.fn(() => true);
    const select = vi.fn();
    const remove = vi.fn();
    const append = vi.fn();
    const textarea = { remove, select, style: {}, value: "" };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        body: { append },
        createElement: vi.fn(() => textarea),
        execCommand,
      },
    });

    await expect(copyRunHistoryUrl("https://app.example/runs")).resolves.toBe(
      "copied",
    );
    expect(append).toHaveBeenCalledWith(textarea);
    expect(select).toHaveBeenCalledOnce();
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(remove).toHaveBeenCalledOnce();
  });

  it("reports unavailable when no copy mechanism exists", async () => {
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: {},
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { body: { append: vi.fn() }, createElement: vi.fn() },
    });

    await expect(copyRunHistoryUrl("https://app.example/runs")).resolves.toBe(
      "unavailable",
    );
  });
});
