import { describe, expect, it } from "vitest";
import { filterRunLogs } from "./filter-run-logs";

describe("Run log filtering", () => {
  const logs = [
    "Starting run",
    "ERROR [api]: failed\n  at fetch()",
    "WARN [cache]: retrying request",
    "Retry ready",
    "Retry ready",
  ];

  it("keeps all entries in source order for an empty or whitespace search", () => {
    expect(filterRunLogs(logs, "")).toEqual(logs);
    expect(filterRunLogs(logs, "  \n ")).toEqual(logs);
  });

  it("matches case-insensitively and keeps the complete multiline entry", () => {
    expect(filterRunLogs(logs, "  error ")).toEqual([logs[1]]);
    expect(filterRunLogs(logs, "fetch()")).toEqual([logs[1]]);
  });

  it("treats regular expression symbols as literal text", () => {
    expect(filterRunLogs(logs, "[api]")).toEqual([logs[1]]);
    expect(filterRunLogs(logs, ".*")).toEqual([]);
  });

  it("filters error and warning entries without changing source order", () => {
    expect(filterRunLogs(logs, "", "error")).toEqual([logs[1]]);
    expect(filterRunLogs(logs, "", "warning")).toEqual([logs[2]]);
    expect(filterRunLogs(logs, "request", "warning")).toEqual([logs[2]]);
    expect(filterRunLogs(logs, "request", "error")).toEqual([]);
  });

  it("preserves duplicate entries without mutating the input", () => {
    const before = [...logs];
    expect(filterRunLogs(logs, "ready")).toEqual([logs[3], logs[4]]);
    expect(logs).toEqual(before);
  });

  it("recognizes severity keywords as whole words, case-insensitively", () => {
    const entries = [
      "fatal: stopped",
      "Exception: timeout",
      "FAILURE",
      "Warning: slow",
      "errorless",
      "forewarning",
    ];
    expect(filterRunLogs(entries, "", "error")).toEqual(entries.slice(0, 3));
    expect(filterRunLogs(entries, "", "warning")).toEqual([entries[3]]);
  });

  it("handles missing matches and an empty list", () => {
    expect(filterRunLogs(logs, "missing")).toEqual([]);
    expect(filterRunLogs([], "error")).toEqual([]);
  });
});
