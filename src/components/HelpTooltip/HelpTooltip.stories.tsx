import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HelpLabel, HelpTooltip } from "./HelpTooltip";

const meta = {
  title: "UI/HelpTooltip",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const storySurface = (children: ReactNode) => (
  <div
    style={{
      background: "var(--fl-color-bg-subtle)",
      border: "1px solid var(--fl-color-border-default)",
      borderRadius: 16,
      color: "var(--fl-color-text-default)",
      padding: 24,
    }}
  >
    {children}
  </div>
);

export const Default: Story = {
  render: () =>
    storySurface(
      <h2>
        <HelpLabel help="Explain what this concept is, why it appears here, and how it affects the Report or review flow.">
          Evidence bundle
        </HelpLabel>
      </h2>,
    ),
};

export const Opened: Story = {
  render: () =>
    storySurface(
      <p>
        Evidence bundle{" "}
        <HelpTooltip label="Evidence bundle" opened>
          Explain what this concept is and how it affects the review flow.
        </HelpTooltip>
      </p>,
    ),
};

export const LongText: Story = {
  render: () =>
    storySurface(
      <p style={{ maxWidth: 320 }}>
        <HelpLabel
          help="The Evidence Bundle contains the Report answers, captured screenshots, traces, logs, and runtime artifacts required for a reviewer to verify the result without trusting agent prose alone."
          label="Evidence bundle details"
        >
          Evidence bundle details
        </HelpLabel>
      </p>,
    ),
};

export const Standalone: Story = {
  render: () =>
    storySurface(
      <p>
        Review decision{" "}
        <HelpTooltip label="Review decision">
          Use this action to move the unresolved Report question toward a named
          owner or missing Evidence.
        </HelpTooltip>
      </p>,
    ),
};

export const Narrow: Story = {
  render: () => (
    <div style={{ maxWidth: 220 }}>
      {storySurface(
        <h2 style={{ overflowWrap: "anywhere" }}>
          <HelpLabel help="This help text remains readable and constrained when the label is translated or the viewport is narrow.">
            A translated evidence label
          </HelpLabel>
        </h2>,
      )}
    </div>
  ),
};

export const Dark: Story = {
  parameters: {
    backgrounds: { default: "dark" },
  },
  render: () =>
    storySurface(
      <h2>
        <HelpLabel help="The tooltip keeps the Fides dark-surface colors while Mantine manages its positioning and interaction behavior.">
          Dark theme help
        </HelpLabel>
      </h2>,
    ),
};
