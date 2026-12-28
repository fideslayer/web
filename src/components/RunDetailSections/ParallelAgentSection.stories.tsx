import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { evidence } from "../../stories/sampleData";
import { ParallelAgentSection } from "./ParallelAgentSection";

const meta = {
  title: "Components/RunDetailSections/ParallelAgentSection",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const DuplicateFallbackChildOutcomes: Story = {
  render: () => (
    <ParallelAgentSection
      evidence={{
        ...evidence,
        parent_review: {
          ...evidence.parent_review,
          agent_outcomes: [
            evidence.parent_review.agent_outcomes[0],
            {
              ...evidence.parent_review.agent_outcomes[0],
              agent_run_id: "child_agent_result_missing",
              role: "challenge_edge",
              summary:
                "Challenge agent result was unavailable, so parent review used available evidence.",
            },
            {
              ...evidence.parent_review.agent_outcomes[0],
              agent_run_id: "child_agent_result_missing",
              role: "challenge_edge",
              summary:
                "Second challenge agent result was unavailable during aggregation.",
            },
          ],
        },
      }}
    />
  ),
  parameters: { colorScheme: "light" },
};

export const DuplicateFallbackChildOutcomesDark: Story = {
  ...DuplicateFallbackChildOutcomes,
  parameters: { colorScheme: "dark" },
};

export const DuplicateFallbackChildOutcomesHebrew: Story = {
  ...DuplicateFallbackChildOutcomes,
  decorators: [
    (Story: () => ReactNode) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};
