import type {
  FlowDraft,
  ProposalArea,
} from "../../coverage/flow-proposal-types";

// Uncovered areas of auth-service#263 at head 995876f.
export const EMAIL_AREA: ProposalArea = {
  area_id: "a3",
  title: "How the email looks to the invitee",
  files: ["email-templates/workspace-invite.html"],
  decision: "uncovered",
  not_applicable_reason: null,
  proposed_flow: {
    flow_id: "f-email",
    name: "Email renders in Gmail",
    state: "draft",
  },
};

export const EMAIL_DRAFT: FlowDraft = {
  name: "Email renders in Gmail",
  instructions:
    "Send the workspace invite to a real Gmail inbox. Open it on desktop, on a phone and in dark mode.",
  evidence_requirements: [
    { step_key: "desktop", kind: "screenshot" },
    { step_key: "phone", kind: "screenshot" },
    { step_key: "dark", kind: "screenshot" },
  ],
};

export const ACCEPTED_AREA: ProposalArea = {
  ...EMAIL_AREA,
  decision: "covered",
  proposed_flow: {
    flow_id: "f-email",
    name: "Email renders in Gmail",
    state: "accepted",
  },
};

export const NOT_APPLICABLE_AREA: ProposalArea = {
  ...EMAIL_AREA,
  decision: "not_applicable",
  not_applicable_reason:
    "The template is unchanged; only Rust escaping changed.",
};
