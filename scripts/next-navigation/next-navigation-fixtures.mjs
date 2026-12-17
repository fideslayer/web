// Deterministic API fixtures, not authenticated/live service evidence.
import { createServer } from "node:http";
import { savedDiagramFlow } from "../flows/flow-diagram-screenshot.mjs";

const fixtures = {
  flows: [
    {
      id: "flow-demo",
      system_id: "demo-system",
      report_ids: ["report-demo"],
      name: "Checkout smoke flow",
      instructions: "Verify the checkout experience is ready for release.",
      site_url: "https://example.test",
      goal: "Verify the checkout experience is ready for release.",
      auth_hint: "Use the demo account.",
      success_hint: "The confirmation page is visible.",
      environments: {
        staging: {
          initial_prompt:
            "Open the checkout page and complete a test purchase.",
          site_url: "https://staging.example.test",
          system_name: "demo-system",
        },
      },
      created_at: "2026-01-01T10:00:00Z",
    },
  ],
  runs: [
    {
      id: "run-demo",
      flow_id: "flow-demo",
      status: "done",
      confidence: 0.92,
      agent_result: 0.92,
      agent_summary: "Checkout completed successfully.",
      report: "The checkout flow passed and the confirmation page was visible.",
      report_answers: null,
      blocked_bucket: null,
      review_decision: "pass",
      review_note: "Ready for release.",
      created_at: "2026-01-01T10:05:00Z",
      finished_at: "2026-01-01T10:06:00Z",
      reviewed_at: "2026-01-01T10:07:00Z",
      archived_at: null,
      environment_key: "staging",
    },
    ...Array.from({ length: 10 }, (_, index) => ({
      id: `run-history-${index + 1}`,
      flow_id: "flow-demo",
      status: index === 8 ? "failed" : index === 9 ? "running" : "done",
      confidence: 0.92,
      agent_result: 0.92,
      agent_summary: "Checkout completed successfully.",
      report: "The checkout flow passed and the confirmation page was visible.",
      report_answers: null,
      blocked_bucket: null,
      review_decision: "pass",
      review_note: "Ready for release.",
      created_at: `2026-01-${String(index + 2).padStart(2, "0")}T10:05:00Z`,
      finished_at: `2026-01-${String(index + 2).padStart(2, "0")}T10:06:00Z`,
      reviewed_at: `2026-01-${String(index + 2).padStart(2, "0")}T10:07:00Z`,
      archived_at: null,
      environment_key: "staging",
    })),
  ],
  validations: [
    {
      id: "validation-demo",
      change_context: { summary: "Checkout release candidate" },
      environment_key: "staging",
      flow_ids: ["flow-demo"],
      run_ids: ["run-demo"],
      status: "ready",
      synthesis: {
        summary: "The release candidate is ready.",
        run_report_count: 1,
        flow_count: 1,
        conclusions: ["Checkout passed."],
        blockers: [],
        gaps: [],
        open_questions: [],
      },
      created_at: "2026-01-01T10:05:00Z",
      updated_at: "2026-01-01T10:07:00Z",
    },
  ],
  workspaceReports: [
    {
      id: "report-checkout",
      workspace_id: "development",
      name: "Checkout validation",
      description: "Collect evidence for the payment confirmation journey.",
      template: { checkout: { question: "Did checkout complete?" } },
      created_at: "2026-01-01T10:00:00Z",
      updated_at: "2026-01-01T10:00:00Z",
    },
    {
      id: "report-accessibility",
      workspace_id: "development",
      name: "Accessibility review",
      description: "Review keyboard and screen-reader evidence.",
      template: {
        accessibility: { question: "Are critical flows accessible?" },
      },
      created_at: "2026-01-01T10:00:00Z",
      updated_at: "2026-01-01T10:00:00Z",
    },
  ],
  reportVersions: [
    {
      created_at: "2026-01-04T10:00:00Z",
      data: {},
      entity_id: "report-demo",
      entity_type: "report",
      id: "report-demo-version-3",
      version: 3,
    },
    {
      created_at: "2026-01-03T10:00:00Z",
      data: {},
      entity_id: "report-checkout",
      entity_type: "report",
      id: "report-checkout-version-2",
      version: 2,
    },
    {
      created_at: "2026-01-02T10:00:00Z",
      data: {},
      entity_id: "report-checkout",
      entity_type: "report",
      id: "report-checkout-version-1",
      version: 1,
    },
  ],
  reports: [
    {
      id: "report-demo",
      system_id: "demo-system",
      name: "Checkout release report",
      description: "Summarize checkout validation evidence.",
      template: { checkout: { question: "Did checkout complete?" } },
      created_at: "2026-01-01T10:00:00Z",
      updated_at: "2026-01-01T10:00:00Z",
    },
  ],
  workspaces: [{ id: "development", name: "Development" }],
  workspaceMemberships: [
    { user_id: "auth0|owner", role: "owner" },
    { user_id: "auth0|member", role: "member" },
  ],
  systems: [
    {
      id: "demo-system",
      name: "Demo Storefront",
      workspace_id: "development",
    },
  ],
  environmentSettings: {
    environments: [
      {
        prompt: "Open the checkout page and complete a test purchase.",
        reference: { key: "staging", system_id: "demo-system" },
      },
    ],
  },
  tokenAttributeProfile: {
    requested_capabilities: ["read"],
    effective_capabilities: ["read"],
    can_request_write: true,
    updated_at: "2026-01-01T10:00:00Z",
  },
};

export async function startMockServer() {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    const path = url.pathname.replace("/api/v1", "");
    let body = {};
    if (
      url.pathname.endsWith("/info") &&
      url.pathname.includes("/api/copilotkit")
    )
      body = {
        agents: {
          default: { description: "Screenshot agent", capabilities: {} },
        },
        version: "screenshots",
        mode: "sse",
      };
    else if (path === "/flows") body = fixtures.flows;
    else if (path === "/flows/flow-demo") body = fixtures.flows[0];
    else if (path === `/flows/${savedDiagramFlow.id}`) body = savedDiagramFlow;
    else if (path === "/reports") body = fixtures.reports;
    else if (path === "/runs") body = fixtures.runs;
    else if (path === "/workspaces") body = fixtures.workspaces;
    else if (path.match(/^\/workspaces\/[^/]+\/memberships$/))
      body = fixtures.workspaceMemberships;
    else if (path.match(/^\/reports\/[^/]+\/versions$/))
      body = fixtures.reportVersions.filter(
        (version) => version.entity_id === path.split("/")[2],
      );
    else if (path.match(/^\/workspaces\/[^/]+\/reports\/[^/]+$/))
      body =
        fixtures.workspaceReports.find(
          (report) => report.id === path.split("/").at(-1),
        ) ?? {};
    else if (path.match(/^\/workspaces\/[^/]+\/reports$/))
      body = fixtures.workspaceReports;
    else if (path === "/validations") body = fixtures.validations;
    else if (path === "/systems") body = fixtures.systems;
    else if (/^\/systems\/[^/]+$/.test(path))
      body =
        fixtures.systems.find((system) => system.id === path.split("/")[2]) ??
        null;
    else if (path === "/settings/environments")
      body = fixtures.environmentSettings;
    else if (path === "/token-attribute-profile")
      body = fixtures.tokenAttributeProfile;
    else if (path.match(/^\/systems\/[^/]+\/members$/)) body = [];
    else if (path === "/runs/run-demo/evidence") body = evidenceFixture();
    else if (url.pathname.startsWith("/api/copilotkit"))
      body = { threadId: "screenshots" };
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
  });
  await new Promise((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", rejectListen);
      resolveListen();
    });
  });
  const address = server.address();
  if (address === null || typeof address === "string")
    throw new Error("Mock server did not expose a port");
  return { server, port: address.port };
}

function evidenceFixture() {
  return {
    run: fixtures.runs[0],
    logs: [],
    artifacts: [],
    artifact_summary: [],
    artifact_manifest: [],
    artifact_status: "ready",
    run_timeline: [],
    run_progress: [],
    trace: {
      trace_status: "unavailable",
      trace_status_reason: null,
      remote_trace_export_status: "unavailable",
      remote_trace_export_status_reason: null,
      trace_correlation_status: "degraded",
      trace_correlation_status_reason: null,
      trace_id: null,
      traceparent: null,
      harness_job_id: null,
    },
    comparison: {
      verdict: "unchanged",
      current_run_id: "run-demo",
      baseline_run_id: null,
      comparison_key: {
        flow_id: "flow-demo",
        flow_version: "current",
        environment_key: "staging",
      },
      baseline_selection: {
        strategy: "none",
        selected_completed_at: null,
        reason: null,
      },
      baseline_run: null,
      current_run: {
        run_id: "run-demo",
        status: "done",
        agent_result: 0.92,
        environment_key: "staging",
        completed_at: "2026-01-01T10:06:00Z",
      },
      meaningful_changes: [],
      evidence_links: [],
      recommended_action: "no_action",
      comparison_status: "complete",
      reason: null,
    },
    parallelism: {
      agent_policy: {
        requested_agent_count: 1,
        effective_agent_count: 1,
        roles: [],
        parallelism_status: "single_agent",
        degraded_reason: null,
      },
      agent_outcomes: [],
      merge_notes: [],
      parallelism_status: "single_agent",
    },
    parent_review: {
      verdict: "pass",
      recommended_action: "no_action",
      summary: "Ready for release.",
      agent_outcomes: [],
      merge_notes: [],
    },
    adapter_status: {
      adapter_status: "not_applicable",
      namespace: null,
      job_name: null,
      job_status: "not_applicable",
      pod_status_summary: null,
      artifact_status: "not_applicable",
      last_transition_at: null,
      reason: null,
      message: null,
      diagnostic_refs: [],
    },
    langsmith: null,
    manager: { current: null, last_result: null },
  };
}
