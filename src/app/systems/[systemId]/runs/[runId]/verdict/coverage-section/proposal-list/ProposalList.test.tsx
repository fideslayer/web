import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { RunPlan } from "../../../../../../../../coverage/plan-types";
import { PLAN_263 } from "../../../../../../../../stories/coverage-fixtures/planData";
import { ProposalList } from "./ProposalList";

vi.mock("../../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en" }),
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

describe("ProposalList", () => {
  it("shows PLANNING when the run has no saved plan", () => {
    const html = renderToStaticMarkup(<ProposalList plan={null} runId="r1" />);
    expect(html).toContain("Planning");
    expect(html).not.toContain("Add flow");
  });

  it("offers Add flow for each uncovered area that has a drafted flow", () => {
    const html = renderToStaticMarkup(
      <ProposalList plan={PLAN_263} runId="r1" />,
    );
    expect(html).toContain("Email renders in Gmail");
    expect(html).toContain("Add flow");
    expect(html).toContain("Mark not applicable");
  });

  it("offers nothing for an area without a drafted flow", () => {
    const plan: RunPlan = {
      ...PLAN_263,
      areas: PLAN_263.areas.map((area) => ({ ...area, proposed_flow: null })),
    };
    const html = renderToStaticMarkup(<ProposalList plan={plan} runId="r1" />);
    expect(html).not.toContain("Add flow");
  });
});
