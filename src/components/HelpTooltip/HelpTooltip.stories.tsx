import type { Meta, StoryObj } from "@storybook/react-vite";
import { HelpLabel } from "./HelpTooltip";

const meta: Meta = {
  title: "Components/HelpTooltip",
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 16, color: "var(--text)", padding: 24 }}>
      <h2>
        <HelpLabel help="Explain what this concept is, why it appears here, and how it affects the Report or review flow.">
          Evidence bundle
        </HelpLabel>
      </h2>
    </div>
  ),
};
