import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { I18nProvider } from "../../i18n";
import {
  ACCEPTED_AREA,
  EMAIL_AREA,
  EMAIL_DRAFT,
  NOT_APPLICABLE_AREA,
} from "../../stories/coverage-fixtures/flowProposalData";
import { FlowProposal } from "./FlowProposal";

const meta = {
  title: "Components/FlowProposal",
  component: FlowProposal,
  parameters: { colorScheme: "light" },
  args: {
    area: EMAIL_AREA,
    draft: EMAIL_DRAFT,
    onAccept: () => undefined,
    onMarkNotApplicable: () => undefined,
  },
} satisfies Meta<typeof FlowProposal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Proposal: Story = {};

export const ProposalDark: Story = { parameters: { colorScheme: "dark" } };

// Tab once, as a keyboard user does, so the focus ring on "Add flow" shows.
const focusAdd = async () => {
  await userEvent.tab();
};

export const FocusedAddFlow: Story = { play: focusAdd };

export const FocusedAddFlowDark: Story = {
  parameters: { colorScheme: "dark" },
  play: focusAdd,
};

export const Accepting: Story = { args: { status: "accepting" } };

export const Accepted: Story = { args: { area: ACCEPTED_AREA } };

export const ErrorKeepsButtons: Story = { args: { status: "error" } };

export const NotApplicable: Story = { args: { area: NOT_APPLICABLE_AREA } };

export const ReasonRequired: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Mark not applicable" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Save not applicable" }),
    );
  },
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
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ width: 1000, height: 625, overflow: "hidden" }}>
      <iframe
        title="Flow proposal at 1440 by 900 px"
        src="/iframe.html?id=components-flowproposal--proposal&viewMode=story"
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
