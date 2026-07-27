import type {
  Evidence,
  Flow,
  ManagerContainerSnapshot,
  ManagerRuntimeArtifact,
  Run,
} from "../apiTypes";

export const flows: Flow[] = [
  {
    id: "flow-checkout",
    name: "Checkout smoke",
    target_url: "https://preview.example.com/checkout",
    goal: "Add an item to the cart and complete checkout with the test card.",
    auth_hint: "Use the seeded QA account.",
    success_hint: "Receipt page is visible.",
    created_at: "2026-07-26T09:00:00Z",
  },
  {
    id: "flow-login",
    name: "Login smoke",
    target_url: "https://preview.example.com/login",
    goal: "Sign in and reach the dashboard.",
    auth_hint: null,
    success_hint: null,
    created_at: "2026-07-26T09:05:00Z",
  },
];

export const runs: Run[] = [
  {
    id: "run-running",
    flow_id: "flow-checkout",
    status: "running",
    confidence: 0.72,
    agent_result: null,
    agent_summary: null,
    report: null,
    report_answers: null,
    blocked_bucket: null,
    review_decision: null,
    review_note: null,
    created_at: "2026-07-26T09:10:00Z",
    finished_at: null,
    reviewed_at: null,
    archived_at: null,
  },
  {
    id: "run-done",
    flow_id: "flow-login",
    status: "done",
    confidence: 0.96,
    agent_result: 0.93,
    agent_summary: "The login flow reached the dashboard and loaded account data.",
    report: "Visited /login, submitted the seeded account, and confirmed the dashboard greeting was visible.",
    report_answers: { login_works: { value: true, confidence: 0.93, evidence_refs: ["screenshot:dashboard"] } },
    blocked_bucket: null,
    review_decision: "pass",
    review_note: "Looks good for release.",
    created_at: "2026-07-26T09:15:00Z",
    finished_at: "2026-07-26T09:18:00Z",
    reviewed_at: "2026-07-26T09:20:00Z",
    archived_at: null,
  },
  {
    id: "run-blocked",
    flow_id: "flow-checkout",
    status: "blocked",
    confidence: 0.41,
    agent_result: 0.22,
    agent_summary: "Checkout could not continue after payment validation failed.",
    report: "The payment form returned a validation error after submitting the test card.",
    report_answers: { checkout_reaches_payment: { value: false, confidence: 0.22, evidence_refs: ["log:payment-validation"] } },
    blocked_bucket: "product_bug",
    review_decision: null,
    review_note: null,
    created_at: "2026-07-26T09:25:00Z",
    finished_at: "2026-07-26T09:29:00Z",
    reviewed_at: null,
    archived_at: "2026-07-26T10:00:00Z",
  },
];

export const artifacts: ManagerRuntimeArtifact[] = [
  {
    content_type: "application/zip",
    kind: "playwright-trace",
    name: "trace.zip",
    path: "/tmp/runs/run-done/trace.zip",
    url: "/artifacts/run-done/trace.zip",
  },
  {
    content_type: "image/png",
    kind: "screenshot",
    name: "dashboard.png",
    path: "/tmp/runs/run-done/dashboard.png",
    url: "https://placehold.co/520x320/ffffff/111111?text=Dashboard",
  },
  {
    content_type: "text/plain",
    kind: "log",
    name: "agent.log",
    path: "/tmp/runs/run-done/agent.log",
    url: "/artifacts/run-done/agent.log",
  },
];

export const containerSnapshot: ManagerContainerSnapshot = {
  artifacts,
  command_line: "agent run --goal 'Sign in and reach the dashboard'",
  container_id: "8f3f7d2adf13",
  exit_code: 0,
  finished_at: "2026-07-26T09:18:00Z",
  image: "startup-agent:latest",
  inspect: {},
  logs_tail: ["opened login page", "submitted credentials", "dashboard visible"],
  name: "flow-check-run-done",
  running: false,
  started_at: "2026-07-26T09:15:00Z",
  status: "exited",
};

export const runtimeFailure: NonNullable<NonNullable<Evidence["manager"]["last_result"]>["failure"]> = {
  category: "browser",
  reason: "Browser context closed before the trace could be finalized.",
  browser_trace_reason: "The container stopped while Playwright was collecting trace.zip.",
  evidence: "agent.log:44",
};

export const evidence: Evidence = {
  run: runs[1],
  logs: ["Starting runtime", "Navigating to https://preview.example.com/login", "Dashboard greeting visible"],
  artifacts,
  artifact_summary: [
    {
      kind: "trace",
      label: "Runtime trace",
      status: "ready",
      url: "/artifacts/run-done/full-trace.jsonl",
      reason: null,
    },
    {
      kind: "log",
      label: "Agent log",
      status: "ready",
      url: "/artifacts/run-done/agent.log",
      reason: null,
    },
    {
      kind: "playwright-trace",
      label: "Playwright trace",
      status: "ready",
      url: "/artifacts/run-done/playwright/trace.zip",
      reason: null,
    },
    {
      kind: "screenshot",
      label: "Screenshots",
      status: "ready",
      url: "https://placehold.co/520x320/ffffff/111111?text=Dashboard",
      reason: null,
    },
  ],
  langsmith: {
    enabled: true,
    endpoint: "https://api.smith.langchain.com",
    project: "flow-check-preview",
    url: "https://smith.langchain.com/o/demo/projects/p/demo/r/abc123",
  },
  manager: {
    current: null,
    last_result: {
      container: containerSnapshot,
      failure: null,
      final_reason: "completed",
    },
  },
};

export const partialEvidence: Evidence = {
  ...evidence,
  artifacts: artifacts.filter((artifact) => artifact.kind === "log" || artifact.kind === "trace"),
  artifact_summary: [
    {
      kind: "trace",
      label: "Runtime trace",
      status: "ready",
      url: "/artifacts/run-done/full-trace.jsonl",
      reason: null,
    },
    {
      kind: "log",
      label: "Agent log",
      status: "ready",
      url: "/artifacts/run-done/agent.log",
      reason: null,
    },
    {
      kind: "playwright-trace",
      label: "Playwright trace",
      status: "missing",
      url: null,
      reason: runtimeFailure.browser_trace_reason ?? runtimeFailure.reason,
    },
    {
      kind: "screenshot",
      label: "Screenshots",
      status: "missing",
      url: null,
      reason: "No standalone screenshots were captured for this run.",
    },
  ],
  manager: {
    current: null,
    last_result: {
      container: containerSnapshot,
      failure: runtimeFailure,
      final_reason: "blocked",
    },
  },
};
