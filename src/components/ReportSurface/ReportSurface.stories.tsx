import type { Meta, StoryObj } from "@storybook/react-vite";
import { evidence, flows } from "../../stories/sampleData";
import { partialEvidence } from "../../stories/partialEvidence";
import { ReportSurface } from "./ReportSurface";

const meta = {
  title: "Components/ReportSurface",
  component: ReportSurface,
  args: {
    flow: flows[1],
    note: "",
    setNote: () => undefined,
    onDecide: () => undefined,
    onRetry: () => undefined,
    retryError: null,
    retrying: false,
    error: null,
  },
} satisfies Meta<typeof ReportSurface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadyForDecision: Story = {
  args: {
    evidence: {
      ...evidence,
      run: {
        ...evidence.run,
        review_decision: null,
        review_note: null,
        reviewed_at: null,
      },
    },
  },
};

export const LightReadyForDecision: Story = {
  decorators: [
    (Story) => {
      document.documentElement.dataset.theme = "light";
      return <Story />;
    },
  ],
  args: ReadyForDecision.args,
};

export const BlockedBeforeReport: Story = {
  args: {
    evidence: {
      ...partialEvidence,
      run: {
        ...partialEvidence.run,
        report: null,
        report_answers: null,
        status: "failed",
      },
    },
  },
};

export const RuntimeFailedWithRetry: Story = {
  args: {
    evidence: partialEvidence,
  },
};

export const EvidenceIncomplete: Story = {
  args: {
    evidence: {
      ...partialEvidence,
      run: { ...partialEvidence.run, status: "done" },
    },
  },
};

export const ConfidencePending: Story = {
  args: {
    evidence: {
      ...evidence,
      run: {
        ...evidence.run,
        agent_result: null,
        confidence: null,
        review_decision: null,
        review_note: null,
        reviewed_at: null,
        status: "running",
      },
    },
  },
};

export const DegradedNoBaselineMissingArtifact: Story = {
  args: {
    evidence: {
      ...partialEvidence,
      artifact_status: "ready",
      run: { ...partialEvidence.run, review_decision: null, status: "done" },
      parent_review: {
        ...partialEvidence.parent_review,
        verdict: "degraded",
        recommended_action: "investigate",
        summary:
          "Child agent result is missing; investigate before validation clears.",
      },
      comparison: {
        ...partialEvidence.comparison,
        verdict: "inconclusive",
        comparison_status: "inconclusive",
        reason: "no_compatible_baseline",
        recommended_action: "investigate",
      },
    },
  },
};

export const PassDecisionRecorded: Story = {
  args: {
    evidence,
  },
};

export const BlockRequiresNote: Story = {
  args: {
    evidence: {
      ...partialEvidence,
      run: { ...partialEvidence.run, review_decision: null },
    },
  },
};

export const ExceptionRequiresNote: Story = {
  args: {
    evidence: { ...evidence, run: { ...evidence.run, review_decision: null } },
    note: "Ship under exception for this cohort.",
  },
};

export const Hebrew: Story = {
  ...ReadyForDecision,
  name: "Hebrew",
  parameters: { locale: "he" },
};
