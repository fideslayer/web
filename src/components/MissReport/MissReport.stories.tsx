import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent } from "storybook/test";
import { I18nProvider } from "../../i18n";
import { MISS_263 } from "../../stories/missData";
import { MissReport } from "./MissReport";

const meta = {
  title: "Components/MissReport",
  component: MissReport,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  args: {
    report: MISS_263,
    onApply: () => undefined,
    onWrite: () => undefined,
    onRerun: () => undefined,
  },
} satisfies Meta<typeof MissReport>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoFlowForEmail: Story = {};

export const Dark: Story = { parameters: { colorScheme: "dark" } };

// Tab once, as a keyboard user does, so the focus ring on the first Apply button shows.
const focusApply = async () => {
  await userEvent.tab();
};

export const FocusedApply: Story = { play: focusApply };

export const FocusedApplyDark: Story = {
  parameters: { colorScheme: "dark" },
  play: focusApply,
};

export const AllApplied: Story = {
  args: {
    report: {
      ...MISS_263,
      actions: MISS_263.actions.map((action) => ({
        ...action,
        state: "applied" as const,
      })),
    },
  },
};

export const NothingToRerun: Story = {
  args: { report: { ...MISS_263, affected_runs: [] } },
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
        title="Miss report at 1440 by 900 px"
        src="/iframe.html?id=components-missreport--no-flow-for-email&viewMode=story"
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
