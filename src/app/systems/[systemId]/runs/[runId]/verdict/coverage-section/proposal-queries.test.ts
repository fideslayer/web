import { describe, expect, it } from "vitest";
import { toProposalArea } from "./proposal-queries";

describe("toProposalArea", () => {
  it("renames the plan area id and keeps the decision and proposed flow", () => {
    const area = toProposalArea({
      id: "a3",
      kind: "email",
      title: "How the email looks",
      files: ["email-templates/workspace-invite.html"],
      flow_id: null,
      flow_name: null,
      decision: "uncovered",
      not_applicable_reason: null,
      proposed_flow: { flow_id: "f1", name: "Email renders", state: "draft" },
    });
    expect(area).toEqual({
      area_id: "a3",
      title: "How the email looks",
      files: ["email-templates/workspace-invite.html"],
      decision: "uncovered",
      not_applicable_reason: null,
      proposed_flow: { flow_id: "f1", name: "Email renders", state: "draft" },
    });
  });
});
