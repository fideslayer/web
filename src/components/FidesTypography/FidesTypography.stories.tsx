import type { Meta, StoryObj } from "@storybook/react-vite";
import { FidesHeading, FidesText } from "./FidesTypography";

const meta = {
  title: "UI/FidesTypography",
  component: FidesText,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof FidesText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  render: () => (
    <div style={{ maxWidth: 560, display: "grid", gap: 12 }}>
      <FidesHeading>Evidence bundle</FidesHeading>
      <FidesText>
        Review the evidence collected during this run before recording a
        decision.
      </FidesText>
      <FidesText variant="muted">
        No comparative baseline is available for this run.
      </FidesText>
      <FidesText variant="label">Required evidence</FidesText>
      <FidesText variant="caption">Updated a few seconds ago</FidesText>
    </div>
  ),
};

export const LongContent: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <FidesHeading>
        Long translated heading that must wrap on narrow screens
      </FidesHeading>
      <FidesText>
        This text represents a long validation message or translated report
        content. It should wrap naturally without clipping or forcing horizontal
        scrolling.
      </FidesText>
    </div>
  ),
};
