import type { ReactElement, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { AuthServiceNotConfiguredError } from "../../../../../../../../generated/auth-service-client";
import { RegistrySignedOutError } from "../../../../../../../../registry/errors/registry-errors";
import { AUTH_SERVICE_263 } from "../../../../../../../../stories/coverageData";
import { PLAN_263 } from "../../../../../../../../stories/coverage-fixtures/planData";
import { newTraceCode } from "../../../../../../../../observability/trace-code";
import { CoverageSection } from "../CoverageSection";
import { GateForbidden } from "../coverage-queries";
import { CoverageErrorState } from "../error-state/CoverageStates";
import {
  causeKeys,
  causeLineKey,
  type CoverageOperation,
} from "../error-state/coverage-error-cause";

type Read = {
  data?: unknown;
  isError: boolean;
  error?: unknown;
  errorUpdatedAt?: number;
  refetch: () => void;
};

const refetch = vi.fn();
let gate: {
  data?: unknown;
  refetch?: () => void;
  isError?: boolean;
  error?: unknown;
  errorUpdatedAt?: number;
} = {};
let read: Read = { isError: false, refetch };
// The read of the other run, which a pending gate can name.
let otherRead: Read = { isError: false, refetch };
// The error view that the section renders; its onRetry is the Try again button.
let errorViewProps: { onRetry?: () => void } = {};

vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", runId: "r1" }),
  useSearchParams: () => new URLSearchParams("sha=" + "a".repeat(40)),
}));
vi.mock("../../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en" }),
}));
vi.mock("../../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));
vi.mock("../../../../../../../queries/runDetails", () => ({
  useRunEvidenceQuery: (id: string) => (id === "r1" ? read : otherRead),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
// Effects are collected, not run, so renderWithEffects can run them in React's order.
let effects: Array<() => void> = [];
vi.mock("react", async (importActual) => ({
  ...(await importActual<typeof import("react")>()),
  useEffect: (effect: () => void) => {
    effects.push(effect);
  },
}));
vi.mock("../../RunVerdictPage", () => ({
  RunVerdictPage: () => <p data-mock="older-verdict-page" />,
}));
vi.mock("../coverage-queries", async (importActual) => ({
  ...(await importActual<typeof import("../coverage-queries")>()),
  useCoverageQuery: () => gate,
  useStartMissingRuns: () => ({ isPending: false, mutate: () => undefined }),
}));
vi.mock("../proposal-queries", async (importActual) => ({
  ...(await importActual<typeof import("../proposal-queries")>()),
  useFlowDraft: () => ({
    data: {
      name: "Email renders in Gmail",
      instructions: "Open the invite in Gmail.",
      evidence_requirements: [{ step_key: "desktop", kind: "screenshot" }],
    },
  }),
  useProposalActions: () => ({
    accept: { isPending: false, isError: false, mutate: () => undefined },
    notApplicable: {
      isPending: false,
      isError: false,
      mutate: () => undefined,
    },
  }),
}));
vi.mock("../error-state/CoverageStates", async (importActual) => {
  const actual =
    await importActual<typeof import("../error-state/CoverageStates")>();
  return {
    ...actual,
    CoverageErrorState: (
      props: Parameters<typeof actual.CoverageErrorState>[0],
    ) => {
      errorViewProps = props;
      return actual.CoverageErrorState(props);
    },
  };
});
vi.mock(
  "../../../../../../../../observability/trace-code",
  async (importActual) => {
    const actual =
      await importActual<
        typeof import("../../../../../../../../observability/trace-code")
      >();
    return { ...actual, newTraceCode: vi.fn(actual.newTraceCode) };
  },
);

/** Renders, then runs the collected effects in reverse: React runs a child effect before its parent's. */
function renderWithEffects(element: ReactElement): string {
  effects = [];
  const html = renderToStaticMarkup(element);
  for (const effect of effects.reverse()) effect();
  return html;
}

const evidence = (plan: unknown, status = "done") => ({
  run: { id: "run-example", status, plan, steps: [] },
  artifact_manifest: [],
});

beforeEach(() => {
  refetch.mockClear();
  vi.mocked(newTraceCode).mockClear();
  gate = {
    data: { status: "not_covered", coverage: AUTH_SERVICE_263 },
    refetch,
  };
  read = { data: evidence(PLAN_263), isError: false, refetch };
  otherRead = { isError: false, refetch };
  errorViewProps = {};
});

it.each([
  [
    new ApiError("no", 404, "{}"),
    "The registry does not know this run or commit",
  ],
  [new TypeError("Failed to fetch"), "We could not reach the registry"],
])("names the cause under the run details title", (error, cause) => {
  read = { data: undefined, isError: true, error, refetch };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("The run details could not be loaded");
  expect(html).toContain(cause);
});

it.each([new ApiError("no", 401, "{}"), new ApiError("no", 403, "{}")])(
  "names the refusal but not the access title under run details",
  (error) => {
    read = { data: undefined, isError: true, error, refetch };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("The run details could not be loaded");
    expect(html).toContain("The registry refused access.");
    expect(html).toContain("Ask the owner of this system for access");
    expect(html).not.toContain("You cannot see this verdict");
  },
);

it("shows the access line for a general run details failure", () => {
  read = {
    data: undefined,
    isError: true,
    error: new Error("bad shape"),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("The run details could not be loaded");
  expect(html).toContain("The page did not get access to the registry.");
  expect(html).not.toContain("The verdict could not be loaded");
});

it("shows the run details error when the gate is pending and the other run runs", () => {
  gate = {
    data: {
      status: "pending",
      coverage: AUTH_SERVICE_263,
      run_id: "run-other",
    },
    refetch,
  };
  otherRead = {
    data: {
      run: { id: "run-other", status: "running", plan: null, steps: [] },
    },
    isError: false,
    refetch,
  };
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("The run details could not be loaded");
});

it("shows the approved plan once the run details are read", () => {
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Plan approved by the agent");
  expect(html).not.toContain("Planning");
});

it("shows PLANNING when the run has no plan", () => {
  read = { data: evidence(null), isError: false, refetch };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Planning");
});

it("shows no PLANNING while the run details load", () => {
  read = { data: undefined, isError: false, refetch };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).not.toContain("Planning");
  expect(html).not.toContain("The run details could not be loaded");
});

it("shows the run details error and no PLANNING when the read fails", () => {
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("The run details could not be loaded");
  expect(html).toContain("Try again");
  expect(html).not.toContain("The verdict could not be loaded");
  expect(html).not.toContain("Planning");
});

it("keeps the approved plan and shows the error after a failed re-read", () => {
  read = {
    data: evidence(PLAN_263),
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Plan approved by the agent");
  expect(html).toContain(
    "The run details could not be refreshed. They may be old.",
  );
  expect(html).not.toContain("could not be loaded");
});

it("reads the run again when Try again is pressed", () => {
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  renderToStaticMarkup(<CoverageSection />);
  errorViewProps.onRetry?.();
  expect(refetch).toHaveBeenCalledTimes(1);
});

it("hides the reviewer and the evidence while the run details are not read", () => {
  read = { data: undefined, isError: false, refetch };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).not.toContain("Nobody has reviewed this run.");
  expect(html).not.toContain("Who said pass");
  expect(html).not.toContain("text notes.");
});

it("says nobody reviewed when the run has no reviewer", () => {
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Nobody has reviewed this run.");
});

it("logs the error name as the cause, never the message", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  read = {
    data: undefined,
    isError: true,
    error: new TypeError("secret detail"),
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  expect(spy).toHaveBeenCalledWith(
    "[coverage] run details not loaded",
    expect.objectContaining({
      operation: "run details read",
      cause: "TypeError",
    }),
  );
  expect(JSON.stringify(spy.mock.calls)).not.toContain("secret detail");
  spy.mockRestore();
});

const otherRun = (status: string) => ({
  data: { run: { id: "run-other", status, plan: null, steps: [] } },
});
const pendingGate = {
  data: { status: "pending", coverage: AUTH_SERVICE_263, run_id: "run-other" },
  refetch,
};

it("shows one inline error when the other run's re-read fails", () => {
  gate = pendingGate;
  otherRead = {
    ...otherRun("running"),
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html.match(/could not be refreshed/g)).toHaveLength(1);
});

it("shows one inline error when both runs fail to re-read", () => {
  gate = pendingGate;
  read = {
    ...read,
    isError: true,
    error: new ApiError("boom", 500, ""),
  };
  otherRead = {
    ...otherRun("running"),
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html.match(/could not be refreshed/g)).toHaveLength(1);
});

it("shows no inline error when the other run's first read fails", () => {
  gate = pendingGate;
  read = { ...read, data: evidence(PLAN_263, "running") };
  otherRead = {
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).not.toContain("could not be refreshed");
  expect(html).not.toContain("could not be loaded");
});

const OWN_TITLE_OPERATIONS: CoverageOperation[] = [
  "run details read",
  "run details refresh",
  "start missing runs",
];
const WITHOUT_OWN_TITLE_OPERATIONS: CoverageOperation[] = [
  "gate read",
  "run evidence read",
];
const UNKNOWN_STATUS_OPERATIONS: CoverageOperation[] = [
  "unknown gate status",
  "unknown run status",
];

// Each row gives the cause line for the operations with own title, then for the others.
it.each([
  [
    "ApiError 401",
    new ApiError("no", 401, "{}"),
    false,
    "ui.coverage.accessRefused",
    null,
    "ui.coverage.errorForbiddenBody",
  ],
  [
    "ApiError 403",
    new ApiError("no", 403, "{}"),
    false,
    "ui.coverage.accessRefused",
    null,
    "ui.coverage.errorForbiddenBody",
  ],
  [
    "GateForbidden",
    new GateForbidden("no", 403, "{}"),
    false,
    "ui.coverage.accessRefused",
    null,
    "ui.coverage.gateForbiddenBody",
  ],
  [
    "ApiError 404",
    new ApiError("no", 404, "{}"),
    false,
    "ui.coverage.errorNotFoundTitle",
    null,
    "ui.coverage.errorNotFoundBody",
  ],
  [
    "ApiError 500",
    new ApiError("no", 500, "{}"),
    false,
    "ui.coverage.errorServerTitle",
    null,
    "ui.coverage.errorStatusBody",
  ],
  [
    "ApiError 429",
    new ApiError("no", 429, "{}"),
    false,
    null,
    null,
    "ui.coverage.errorStatusBody",
  ],
  [
    "TypeError",
    new TypeError("Failed to fetch"),
    false,
    "ui.coverage.errorNetworkTitle",
    null,
    "ui.coverage.errorNetworkBody",
  ],
  [
    "SyntaxError",
    new SyntaxError("Unexpected token"),
    false,
    "ui.coverage.answerUnreadable",
    "ui.coverage.answerUnreadable",
    "ui.coverage.errorBody",
  ],
  [
    "DOMException",
    new DOMException("aborted", "AbortError"),
    false,
    "ui.coverage.answerUnreadable",
    "ui.coverage.answerUnreadable",
    "ui.coverage.errorBody",
  ],
  [
    "RegistrySignedOutError",
    new RegistrySignedOutError("Sign in"),
    false,
    "ui.coverage.accessMissing",
    "ui.coverage.accessMissing",
    "ui.coverage.errorBody",
  ],
  [
    "workspace not selected",
    new Error("Select a workspace before using its registry."),
    false,
    "ui.coverage.accessMissing",
    "ui.coverage.accessMissing",
    "ui.coverage.errorBody",
  ],
  [
    "AuthServiceNotConfiguredError",
    new AuthServiceNotConfiguredError(),
    false,
    "ui.coverage.accessMissing",
    "ui.coverage.accessMissing",
    "ui.coverage.errorBody",
  ],
  [
    "unknown status, no error",
    undefined,
    true,
    "ui.coverage.unknownTitle",
    null,
    "ui.coverage.unknownBody",
  ],
])(
  "names the cause for %s under each operation",
  (_name, error, unknownStatus, ownLine, otherLine, body) => {
    for (const operation of OWN_TITLE_OPERATIONS) {
      expect(causeLineKey(operation, error, unknownStatus)).toBe(ownLine);
    }
    for (const operation of WITHOUT_OWN_TITLE_OPERATIONS) {
      expect(causeLineKey(operation, error, unknownStatus)).toBe(otherLine);
    }
    if (unknownStatus) {
      for (const operation of UNKNOWN_STATUS_OPERATIONS) {
        expect(causeLineKey(operation, error, unknownStatus)).toBe(otherLine);
      }
    }
    expect(causeKeys(error, unknownStatus).body).toBe(body);
  },
);

it.each(["run evidence read", "run details read"] as const)(
  "repeats no sentence for a 403 on the %s",
  (operation) => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation={operation}
        error={new ApiError("no", 403, "{}")}
      />,
    );
    const lines = [...html.matchAll(/<(h1|p)[^>]*>([^<]*)<\/\1>/g)].map(
      (match) => match[2],
    );
    expect(lines.length).toBeGreaterThan(3);
    expect(new Set(lines).size).toBe(lines.length);
  },
);

const coverageLogs = (spy: { mock: { calls: unknown[][] } }) =>
  spy.mock.calls.filter(([text]) => String(text).startsWith("[coverage]"));

it("logs a hidden failed read of the other run once", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  gate = pendingGate;
  read = { data: evidence(PLAN_263, "running"), isError: false, refetch };
  otherRead = {
    isError: true,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 1,
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  const logs = coverageLogs(spy);
  expect(logs).toHaveLength(1);
  expect(logs[0][1]).toEqual(
    expect.objectContaining({ operation: "run details read", status: 500 }),
  );
  expect(newTraceCode).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});

it("logs a second hidden failure when the other run fails again with a new error", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  gate = pendingGate;
  read = { data: evidence(PLAN_263, "running"), isError: false, refetch };
  otherRead = {
    isError: true,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 1,
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  otherRead = {
    ...otherRead,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 2,
  };
  renderWithEffects(<CoverageSection />);
  expect(coverageLogs(spy)).toHaveLength(2);
  spy.mockRestore();
});

it("logs a shown failure once", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 1,
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  const logs = coverageLogs(spy);
  expect(logs).toHaveLength(1);
  expect(logs[0][1]).toEqual(
    expect.objectContaining({ operation: "run details read" }),
  );
  spy.mockRestore();
});

it("logs one gate line and one details line when the gate and the details fail", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  gate = {
    isError: true,
    error: new ApiError("gate", 500, ""),
    errorUpdatedAt: 1,
    refetch,
  };
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 1,
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  expect(spy).toHaveBeenCalledWith(
    "[coverage] verdict not shown",
    expect.objectContaining({ operation: "gate read" }),
  );
  expect(spy).toHaveBeenCalledWith(
    "[coverage] run details not loaded",
    expect.objectContaining({ operation: "run details read" }),
  );
  expect(coverageLogs(spy)).toHaveLength(2);
  spy.mockRestore();
});

it("logs the details line when the gate status is unknown", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  gate = {
    data: { status: "new-status", coverage: AUTH_SERVICE_263 },
    refetch,
  };
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 1,
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  expect(spy).toHaveBeenCalledWith(
    "[coverage] run details not loaded",
    expect.objectContaining({ operation: "run details read" }),
  );
  spy.mockRestore();
});

it("logs a failure once when the same error object renders twice", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const error = new ApiError("boom", 500, "");
  read = { data: undefined, isError: true, error, errorUpdatedAt: 1, refetch };
  renderWithEffects(<CoverageSection />);
  renderWithEffects(<CoverageSection />);
  expect(coverageLogs(spy)).toHaveLength(1);
  spy.mockRestore();
});

it("logs again when a new error object fails", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 1,
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    errorUpdatedAt: 2,
    refetch,
  };
  renderWithEffects(<CoverageSection />);
  expect(coverageLogs(spy)).toHaveLength(2);
  spy.mockRestore();
});

it("shows the trace code that the log line holds", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  read = {
    data: undefined,
    isError: true,
    error: new TypeError("Failed to fetch"),
    errorUpdatedAt: 1,
    refetch,
  };
  const html = renderWithEffects(<CoverageSection />);
  const code = /Trace code ([A-Z0-9]+)/.exec(html)?.[1];
  expect(code).toMatch(/^[A-Z0-9]+$/);
  expect(spy).toHaveBeenCalledWith(
    "[coverage] run details not loaded",
    expect.objectContaining({ traceCode: code }),
  );
  spy.mockRestore();
});

it("keeps one log line and the same code when a hidden failure is shown later", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const error = new ApiError("boom", 500, "");
  gate = pendingGate;
  read = { data: evidence(PLAN_263, "running"), isError: false, refetch };
  otherRead = { isError: true, error, errorUpdatedAt: 1, refetch };
  renderWithEffects(<CoverageSection />);
  expect(coverageLogs(spy)).toHaveLength(1);
  gate = {
    data: { status: "not_covered", coverage: AUTH_SERVICE_263 },
    refetch,
  };
  read = { data: undefined, isError: true, error, errorUpdatedAt: 1, refetch };
  const html = renderWithEffects(<CoverageSection />);
  expect(coverageLogs(spy)).toHaveLength(1);
  const code = /Trace code ([A-Z0-9]+)/.exec(html)?.[1];
  expect(spy).toHaveBeenCalledWith(
    "[coverage] run details not loaded",
    expect.objectContaining({ traceCode: code }),
  );
  spy.mockRestore();
});

it("makes no trace code when the registry gave a trace id", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const error = new ApiError("boom", 500, '{"trace_id":"tr-1"}');
  renderWithEffects(<CoverageErrorState operation="gate read" error={error} />);
  renderWithEffects(<CoverageErrorState operation="gate read" error={error} />);
  expect(newTraceCode).not.toHaveBeenCalled();
  spy.mockRestore();
});

it("makes one trace code for one failed read, shown and logged", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const error = new ApiError("boom", 500, "{}");
  const element = <CoverageErrorState operation="gate read" error={error} />;
  const html = renderWithEffects(element);
  renderWithEffects(element);
  expect(newTraceCode).toHaveBeenCalledTimes(1);
  const shown = /Trace code ([A-Z0-9]+)/.exec(html)?.[1];
  expect(shown).toBeDefined();
  expect(coverageLogs(spy)[0][1]).toMatchObject({ traceCode: shown });
  expect(coverageLogs(spy)).toHaveLength(1);
  spy.mockRestore();
});

it("makes one trace code for a status without an error", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  renderWithEffects(
    <CoverageErrorState operation="unknown gate status" unknownStatus />,
  );
  expect(newTraceCode).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});
