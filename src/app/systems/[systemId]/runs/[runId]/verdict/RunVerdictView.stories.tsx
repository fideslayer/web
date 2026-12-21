import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import type { Evidence, Run } from "../../../../../../apiTypes";
import { evidence as sampleEvidence } from "../../../../../../stories/sampleEvidenceData";
import { RunVerdictView } from "./RunVerdictView";

const RUN_ID = "run_1";
const HEAD_SHA = "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678";

// A finished Run with the given review decision. No video, so the NO-GO story needs no blob fetch.
function finishedEvidence(review_decision: Run["review_decision"]): Evidence {
  return {
    ...sampleEvidence,
    run: { ...sampleEvidence.run, id: RUN_ID, status: "done", review_decision },
    artifact_manifest: [],
  };
}

const meta = {
  title: "Components/RunVerdictView",
  component: RunVerdictView,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    state: "go",
    evidence: finishedEvidence("pass"),
    runId: RUN_ID,
    runHref: `/systems/payments/runs/${RUN_ID}`,
    reportHref: `/systems/payments/runs/${RUN_ID}/report`,
    enforcement: { repository: "", pr: "", sha: "" },
    header: () => null,
  },
} satisfies Meta<typeof RunVerdictView>;

export default meta;
type Story = StoryObj<typeof meta>;

// No ?sha= in the URL: the verdict comes from the Run's own review.
export const GoWithoutSha: Story = {};

export const GoWithMatchingSha: Story = {
  args: {
    enforcement: { repository: "fideslayer/web", pr: "953", sha: HEAD_SHA },
  },
};

export const Loading: Story = {
  args: {
    state: "gate-loading",
    enforcement: { repository: "fideslayer/web", pr: "953", sha: HEAD_SHA },
  },
};

export const GateError: Story = {
  args: {
    state: "gate-error",
    enforcement: { repository: "fideslayer/web", pr: "953", sha: HEAD_SHA },
  },
};

export const NoGo: Story = {
  args: {
    state: "no-go",
    evidence: finishedEvidence("block"),
  },
};
