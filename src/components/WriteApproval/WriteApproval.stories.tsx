import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { WriteApproval } from "./WriteApproval";
import { WriteApprovalRecovery } from "./WriteApprovalRecovery";

const meta = {
  title: "Components/WriteApproval",
  component: WriteApproval,
  parameters: { colorScheme: "light" },
  args: {
    approval: {
      id: "fixture-approval",
      reason: "write_approval",
      metadata: {
        actionRequests: [
          {
            name: "create_system",
            description: "Create a system in the selected workspace",
            args: {
              workspace: "demo",
              name: "Checkout",
              environment: "staging",
              apiKey: "[REDACTED]",
            },
          },
        ],
      },
    },
    onDecide: async () => {},
  },
} satisfies Meta<typeof WriteApproval>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ProposedWrite: Story = {};
export const Batch: Story = {
  args: {
    approval: {
      ...meta.args.approval,
      metadata: {
        actionRequests: [
          ...meta.args.approval.metadata.actionRequests,
          {
            name: "delete_run",
            description: "Delete the selected run",
            args: { runId: "run-checkout-123", system: "Checkout" },
          },
        ],
      },
    },
  },
};
export const MixedBatch: Story = {
  ...Batch,
  play: async ({ canvasElement }) => {
    const buttons = canvasElement.querySelectorAll("button");
    buttons[0]?.click();
    await new Promise(requestAnimationFrame);
    buttons[5]?.click();
    await new Promise(requestAnimationFrame);
    canvasElement
      .querySelector('[role="alert"]')
      ?.scrollIntoView({ block: "end" });
  },
};
// Dark covers the pending state here: the file budget allows one dark capture.
export const Submitting: Story = {
  parameters: { colorScheme: "dark" },
  play: async ({ canvasElement }) => {
    canvasElement.querySelector("button")?.click();
    await new Promise(requestAnimationFrame);
  },
};
// 390 px phone width with a 16 px gutter on each side.
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: "24.375rem", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
};
// A small light card on paper has little ink, so it falls under the blank-capture floor; HomeCallout opts out the same way.
export const Hebrew: Story = {
  tags: ["screenshot-allow-blank"],
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl" style={{ width: 340 }}>
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};
export const Recovery: Story = {
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  render: () => (
    <WriteApprovalRecovery pending={false} onReconnect={() => {}} />
  ),
};
export const RecoveryDark: Story = {
  parameters: { colorScheme: "dark" },
  render: Recovery.render,
};
// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl" style={{ width: 340 }}>
      <Story />
    </div>
  </I18nProvider>
);
export const RecoveryHebrew: Story = {
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  render: Recovery.render,
  decorators: [hebrew],
};
// 390 px phone width with a 16 px gutter on each side.
const phoneFrame = (Story: () => ReactNode) => (
  <div style={{ width: "24.375rem", padding: "1rem" }}>
    <Story />
  </div>
);
export const RecoveryPhone: Story = {
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  render: Recovery.render,
  decorators: [phoneFrame],
};
