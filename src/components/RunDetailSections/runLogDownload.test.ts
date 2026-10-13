import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildRunLogsText,
  downloadRunLogs,
  RUN_LOGS_TEXT_CONTENT_TYPE,
} from "./runLogDownload";

const originalDocument = globalThis.document;

const originalCreateObjectURL = URL.createObjectURL.bind(URL);
const originalRevokeObjectURL = URL.revokeObjectURL.bind(URL);

afterEach(() => {
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: originalDocument,
  });

  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

describe("run log download", () => {
  it("preserves ordered Unicode and multiline log entries as plain text", () => {
    expect(
      buildRunLogsText(["first\nsecond", "עברית ✓", "तीसरा", "last"]),
    ).toBe("first\nsecond\nעברית ✓\nतीसरा\nlast");
  });

  it("starts a text download with the matching log contents", async () => {
    const click = vi.fn();
    const append = vi.fn();
    const remove = vi.fn();
    let downloadedBlob: Blob | undefined;

    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        body: { append },
        createElement: vi.fn(() => ({ click, remove, style: {} })),
      },
    });

    URL.createObjectURL = vi.fn((blob: Blob) => {
      downloadedBlob = blob;
      return "blob:run-logs";
    });
    URL.revokeObjectURL = vi.fn();

    downloadRunLogs(
      ["α", "line one\nline two", "עברית"],
      new Date("2026-10-13"),
    );

    expect(click).toHaveBeenCalledOnce();
    expect(append).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:run-logs");
    expect(downloadedBlob).toBeInstanceOf(Blob);
    expect(downloadedBlob?.type).toBe(RUN_LOGS_TEXT_CONTENT_TYPE);
    expect(await downloadedBlob?.text()).toBe("α\nline one\nline two\nעברית");
  });

  it("cleans up the anchor and object URL when clicking the download fails", () => {
    const remove = vi.fn();
    const click = vi.fn(() => {
      throw new Error("blocked");
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        body: { append: vi.fn() },
        createElement: vi.fn(() => ({ click, remove, style: {} })),
      },
    });
    URL.createObjectURL = vi.fn(() => "blob:run-logs");
    URL.revokeObjectURL = vi.fn();

    expect(() => downloadRunLogs(["log"])).toThrow("blocked");
    expect(remove).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:run-logs");
  });
});
