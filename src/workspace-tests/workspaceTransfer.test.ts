import { afterEach, describe, expect, it, vi } from "vitest";
import {
  downloadWorkspaceTransferFile,
  parseWorkspaceTransferFile,
} from "../workspace-transfer-files/workspaceTransfer";

const originalNavigator = globalThis.navigator;
const originalDocument = globalThis.document;
const originalWindow = globalThis.window;
const originalCreateObjectURL = URL.createObjectURL.bind(URL);
const originalRevokeObjectURL = URL.revokeObjectURL.bind(URL);

afterEach(() => {
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: originalNavigator,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: originalDocument,
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: originalWindow,
  });
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

describe("workspace transfer", () => {
  it("downloads an export even when the browser supports file sharing", async () => {
    const click = vi.fn();
    const share = vi.fn();
    const append = vi.fn();
    const remove = vi.fn();

    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { canShare: vi.fn(() => true), share },
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        body: { append },
        createElement: vi.fn(() => ({
          click,
          remove,
          style: {},
        })),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { setTimeout: vi.fn() },
    });
    URL.createObjectURL = vi.fn(() => "blob:workspace-export");
    URL.revokeObjectURL = vi.fn();

    await downloadWorkspaceTransferFile({ version: 1 });

    expect(click).toHaveBeenCalledOnce();
    expect(share).not.toHaveBeenCalled();
    expect(append).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
  });

  it("uses the native share sheet for a touch-first browser", async () => {
    const click = vi.fn();
    const share = vi.fn();

    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { canShare: vi.fn(() => true), share },
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        body: { append: vi.fn() },
        createElement: vi.fn(() => ({ click, remove: vi.fn(), style: {} })),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        matchMedia: vi.fn(() => ({ matches: true })),
        setTimeout: vi.fn(),
      },
    });

    await downloadWorkspaceTransferFile({ version: 1 });

    expect(share).toHaveBeenCalledOnce();
    expect(click).not.toHaveBeenCalled();
  });

  it("leaves JSON schema validation to the Registry", () => {
    expect(parseWorkspaceTransferFile({ version: 2, systems: [] })).toEqual({
      version: 2,
      systems: [],
    });
  });

  it("rejects non-object JSON before sending it to the Registry", () => {
    expect(() => parseWorkspaceTransferFile([])).toThrow(
      "Choose a JSON workspace export.",
    );
  });
});
