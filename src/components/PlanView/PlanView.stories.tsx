import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { PLAN_263 } from "../../stories/coverage-fixtures/planData";
import { PlanView } from "./PlanView";

const meta = {
  title: "Components/PlanView",
  component: PlanView,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  args: { plan: PLAN_263 },
} satisfies Meta<typeof PlanView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ApprovedByAgent: Story = {};

export const ApprovedDark: Story = { parameters: { colorScheme: "dark" } };

export const PlannedArtifacts: Story = {
  args: {
    plan: {
      ...PLAN_263,
      areas: PLAN_263.areas.map((area, index) =>
        index === 0
          ? {
              ...area,
              artifacts: [
                { step_key: "send", kind: "screenshot", title: "Invite email" },
                { step_key: "send", kind: "video", title: "Invite recording" },
              ],
            }
          : area,
      ),
    },
  },
};

// PLANNING: no run exists yet, the agent is still writing the plan.
export const Planning: Story = { args: { plan: null } };

export const PlanningDark: Story = {
  args: { plan: null },
  parameters: { colorScheme: "dark" },
};

export const DraftWaitingApproval: Story = {
  args: { plan: { ...PLAN_263, status: "planning", approved_by_kind: null } },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
export const Hebrew: Story = {
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};

// Captures run at 1000 px, so the 1440 frame is scaled to fit; its own viewport stays 1440 px.
export const Desktop1440: Story = {
  render: () => (
    <div style={{ width: 1000, height: 625, overflow: "hidden" }}>
      <iframe
        title="Plan at 1440 by 900 px"
        src="/iframe.html?id=components-planview--approved-by-agent&viewMode=story"
        width={1440}
        height={900}
        style={{
          border: 0,
          transform: "scale(0.6944)",
          transformOrigin: "0 0",
        }}
      />
    </div>
  ),
};
