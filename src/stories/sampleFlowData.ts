import type { Flow, Run } from "../apiTypes";

export const flows: Flow[] = [
  {
    id: "flow-checkout",
    system_id: "Marketing website",
    name: "Checkout smoke",
    site_url: "https://preview.example.com/checkout",
    environments: {
      staging: {
        initial_prompt:
          "Run against https://preview.example.com/checkout using staging data.",
      },
      prod: {
        initial_prompt:
          "Run against https://app.example.com/checkout using production-safe checks.",
      },
    },
    goal: "Add an item to the cart and complete checkout with the test card.",
    auth_hint: "Use the seeded QA account.",
    success_hint: "Receipt page is visible.",
    report_template: {
      evidence_requirements: ["receipt screenshot", "payment trace"],
    },
    created_at: "2026-07-26T09:00:00Z",
  },
  {
    id: "flow-login",
    system_id: "Marketing website",
    name: "Login smoke",
    site_url: "https://preview.example.com/login",
    environments: {
      staging: {
        initial_prompt:
          "Run against https://preview.example.com/login using staging data.",
      },
    },
    goal: "Sign in and reach the dashboard.",
    auth_hint: null,
    success_hint: null,
    report_template: { evidence_requirements: ["dashboard screenshot"] },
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
    agent_summary:
      "The login flow reached the dashboard and loaded account data.",
    report:
      "final reason: completed\ncontainer fideslayer-run-done (fideslayer-agent:login-smoke)\nstatus: exited\ncommand: fideslayer-agent:login-smoke\nexit code: 0",
    report_answers: {
      login_works: {
        value: true,
        confidence: 0.93,
        evidence_refs: ["screenshot:dashboard"],
      },
    },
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
    agent_summary:
      "Checkout could not continue after payment validation failed.",
    report:
      "The payment form returned a validation error after submitting the test card.",
    report_answers: {
      checkout_reaches_payment: {
        value: false,
        confidence: 0.22,
        evidence_refs: ["log:payment-validation"],
      },
    },
    blocked_bucket: "product_bug",
    review_decision: null,
    review_note: null,
    created_at: "2026-07-26T09:25:00Z",
    finished_at: "2026-07-26T09:29:00Z",
    reviewed_at: null,
    archived_at: "2026-07-26T10:00:00Z",
  },
];
