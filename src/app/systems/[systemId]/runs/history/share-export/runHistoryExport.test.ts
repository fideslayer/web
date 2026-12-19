import { afterEach, describe, expect, it, vi } from "vitest";
import type { Flow, Run } from "../../../../../../api";
import { buildRunHistoryCsv, downloadRunHistoryCsv } from "./runHistoryExport";

const originalDocument = globalThis.document;
const originalWindow = globalThis.window;
const originalCreateObjectURL = URL.createObjectURL.bind(URL);
const originalRevokeObjectURL = URL.revokeObjectURL.bind(URL);

const flow: Flow = {
  created_at: "2026-08-18T09:00:00Z",
  id: "checkout",
  name: 'Checkout, "primary"',
  report_ids: [],
  instructions: "Validate checkout",
  system_id: "payments",
};

const run: Run = {
  agent_result: null,
  agent_summary: null,
  archived_at: null,
  blocked_bucket: null,
  confidence: null,
  created_at: "2026-08-18T10:00:00Z",
  environment_key: "=production",
  execution_target: null,
  finished_at: null,
  flow_id: flow.id,
  id: "+run-checkout",
  report: null,
  report_answers: null,
  review_decision: null,
  review_note: null,
  reviewed_at: null,
  status: "done",
};

afterEach(() => {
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

describe("System Run history export", () => {
  it("creates a formula-safe CSV with user-visible Flow names", () => {
    expect(buildRunHistoryCsv([run], [flow])).toBe(
      '"Run ID","Flow","Status","Environment","Human review","Created at (UTC)","Finished at (UTC)"\r\n"\'+run-checkout","Checkout, ""primary""","done","\'=production","unreviewed","2026-08-18T10:00:00Z",""',
    );
  });

  it("downloads a dated CSV file", () => {
    const click = vi.fn();
    const remove = vi.fn();
    const append = vi.fn();
    const anchor = { click, download: "", href: "", remove, style: {} };

    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { body: { append }, createElement: vi.fn(() => anchor) },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        setTimeout: vi.fn((callback: () => void) => {
          callback();
          return 1;
        }),
      },
    });
    URL.createObjectURL = vi.fn(() => "blob:run-history-export");
    URL.revokeObjectURL = vi.fn();

    downloadRunHistoryCsv([run], [flow], new Date("2026-08-20T10:00:00Z"));

    expect(anchor.download).toBe("fideslayer-run-history-2026-08-20.csv");
    expect(anchor.href).toBe("blob:run-history-export");
    expect(append).toHaveBeenCalledWith(anchor);
    expect(click).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:run-history-export");
  });
});
