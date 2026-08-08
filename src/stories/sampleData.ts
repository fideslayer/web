import type { Evidence, Flow, ManagerContainerSnapshot, ManagerRuntimeArtifact, Validation, Run } from "../apiTypes";
import { adapterStatus } from "./adapterData";
import { artifactManifest } from "./artifactManifestData";
import { readyArtifactSummary } from "./artifactSummaries";
import { comparison } from "./comparisonData";
import { parallelism, parentReview } from "./parallelData";
import { runTimeline, traceArtifact, traceStatus } from "./traceData";
import { readyRunProgress } from "./runProgressData";

export { runtimeFailure } from "./runtimeData";

export const flows: Flow[] = [
  {
    id: "flow-checkout",
    system_id: "Marketing website",
    name: "Checkout smoke",
    site_url: "https://preview.example.com/checkout",
    environments: { staging: { initial_prompt: "Run against https://preview.example.com/checkout using staging data." }, prod: { initial_prompt: "Run against https://app.example.com/checkout using production-safe checks." } },
    goal: "Add an item to the cart and complete checkout with the test card.",
    auth_hint: "Use the seeded QA account.",
    success_hint: "Receipt page is visible.", report_template: { evidence_requirements: ["receipt screenshot", "payment trace"] },
    created_at: "2026-07-26T09:00:00Z",
  },
  {
    id: "flow-login",
    system_id: "Marketing website",
    name: "Login smoke",
    site_url: "https://preview.example.com/login",
    environments: { staging: { initial_prompt: "Run against https://preview.example.com/login using staging data." } },
    goal: "Sign in and reach the dashboard.",
    auth_hint: null,
    success_hint: null, report_template: { evidence_requirements: ["dashboard screenshot"] },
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
    report: "final reason: completed\ncontainer fideslayer-run-done (fideslayer-agent:login-smoke)\nstatus: exited\ncommand: fideslayer-agent:login-smoke\nexit code: 0",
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
export const validations: Validation[] = [{ id: "validation-preview-1", change_context: { kind: "manual", summary: "Checkout release candidate" }, environment_key: "staging", flow_ids: ["flow-checkout", "flow-login"], report_ids: ["report-checkout"], run_ids: ["run-running", "run-done"], status: "running", synthesis: { summary: "Agent synthesis prepared a full Validation Report from 2 Flow Run reports across 2 selected flows.", run_report_count: 2, flow_count: 2, conclusions: ["run-done: Login flow reached the dashboard and loaded account data."], blockers: [], gaps: ["run-running: missing Flow Run report evidence"], open_questions: ["What evidence is still needed for run-running?"], evidence_matrix: [{ flow_id: "flow-login", run_id: "run-done", requirement: "dashboard screenshot", status: "satisfied", evidence_refs: ["screenshot:dashboard"] }, { flow_id: "flow-checkout", run_id: "run-running", requirement: "receipt screenshot", status: "missing", evidence_refs: [] }] }, created_at: "2026-07-26T09:09:00Z", updated_at: "2026-07-26T09:20:00Z" }];
export const artifacts: ManagerRuntimeArtifact[] = [
  traceArtifact,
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
  image: "fideslayer-agent:latest",
  inspect: {},
  logs_tail: ["opened login page", "submitted credentials", "dashboard visible"],
  name: "fideslayer-run-done",
  running: false,
  started_at: "2026-07-26T09:15:00Z",
  status: "exited",
};
export const evidence: Evidence = {
  run: runs[1],
  logs: ["Starting runtime", "Navigating to https://preview.example.com/login", "Dashboard greeting visible"],
  artifacts,
  artifact_summary: readyArtifactSummary,
  artifact_manifest: artifactManifest(artifacts),
  artifact_status: "ready",
  run_timeline: runTimeline,
  run_progress: readyRunProgress,
  trace: traceStatus,
  comparison,
  parallelism,
  parent_review: parentReview,
  adapter_status: adapterStatus,
  langsmith: { enabled: true, endpoint: "https://api.smith.langchain.com", project: "fideslayer-preview", url: "https://smith.langchain.com/o/demo/projects/p/demo/r/abc123" },
  manager: { current: null, last_result: {
      container: containerSnapshot,
      failure: null,
      final_reason: "completed",
    },
  },
};
