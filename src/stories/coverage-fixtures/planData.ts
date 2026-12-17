import type { RunPlan } from "../../coverage/plan-types";

// Plan for auth-service#263 at head 995876f: two areas have a flow, two do not.
export const PLAN_263: RunPlan = {
  status: "approved",
  approved_by_kind: "agent",
  created_at: "2026-12-17T03:10:00Z",
  areas: [
    {
      id: "a1",
      kind: "code",
      title: "Invite email code",
      files: ["src/invitation_email/*"],
      flow_id: "f-tests",
      flow_name: "auth-service-gates",
      decision: "covered",
      not_applicable_reason: null,
      proposed_flow: null,
    },
    {
      id: "a2",
      kind: "dependencies",
      title: "Dependencies",
      files: ["Cargo.toml", "Cargo.lock"],
      flow_id: "f-tests",
      flow_name: "auth-service-gates",
      decision: "covered",
      not_applicable_reason: null,
      proposed_flow: null,
    },
    {
      id: "a3",
      kind: "email",
      title: "How the email looks to the invitee",
      files: ["email-templates/workspace-invite.html"],
      flow_id: null,
      flow_name: null,
      decision: "uncovered",
      not_applicable_reason: null,
      proposed_flow: {
        flow_id: "f-email",
        name: "Email renders in Gmail",
        state: "draft",
      },
    },
    {
      id: "a4",
      kind: "docs",
      title: "Changelog entry",
      files: ["CHANGELOG.md"],
      flow_id: null,
      flow_name: null,
      decision: "not_applicable",
      not_applicable_reason: "Text only, no running behavior.",
      proposed_flow: null,
    },
  ],
};
