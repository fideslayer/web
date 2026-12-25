import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent } from "storybook/test";
import { AUTH_SERVICE_263 } from "../../stories/coverageData";
import { I18nProvider } from "../../i18n";
import { CoverageVerdict } from "./CoverageVerdict";

const agentReviewer = {
  reviewer_kind: "agent",
  reviewed_display_name: null,
  on_behalf_of_name: "Ofek",
  owner_known: true,
  owner_is_viewer: false,
  self_approved: true,
} as const;

const meta = {
  title: "Components/CoverageVerdict",
  component: CoverageVerdict,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  args: {
    items: AUTH_SERVICE_263,
    subtitle: "fideslayer/auth-service · PR #263 · head 995876f",
    reviewer: agentReviewer,
    evidence: { files: 0, notes: 4, strength: "standard" },
    onStartMissing: () => undefined,
  },
} satisfies Meta<typeof CoverageVerdict>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoGoTwoAreasUnchecked: Story = {};

export const Running: Story = {
  args: { unfinished: "running", reviewer: null },
};

export const NoGoDark: Story = { parameters: { colorScheme: "dark" } };

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
export const NoGoHebrew: Story = {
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

export const GoAllChecked: Story = {
  args: {
    items: AUTH_SERVICE_263.slice(0, 2),
    reviewer: {
      reviewer_kind: "human",
      reviewed_display_name: "Dana K.",
      on_behalf_of_name: null,
      owner_known: false,
      owner_is_viewer: false,
      self_approved: false,
    },
    evidence: { files: 6, notes: 2, strength: "strong" },
  },
};

export const GoDark: Story = {
  ...GoAllChecked,
  parameters: { colorScheme: "dark" },
};

// Tab once, as a keyboard user does, so the focus ring on "Start missing runs" shows.
const focusStart = async () => {
  await userEvent.tab();
};

export const FocusedStartButton: Story = { play: focusStart };

export const FocusedStartButtonDark: Story = {
  parameters: { colorScheme: "dark" },
  play: focusStart,
};

export const FailedArea: Story = {
  args: {
    items: AUTH_SERVICE_263.map((item, index) =>
      index === 1 ? { ...item, status: "failed" as const } : item,
    ).slice(0, 2),
    reviewer: null,
  },
};

// Captures run at 1000 px, so the 1440 frame is scaled to fit; its own viewport stays 1440 px.
export const Desktop1440: Story = {
  render: () => (
    <div style={{ width: 1000, height: 625, overflow: "hidden" }}>
      <iframe
        title="Coverage verdict at 1440 by 900 px"
        src="/iframe.html?id=components-coverageverdict--no-go-two-areas-unchecked&viewMode=story"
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

export const Mobile390: Story = {
  render: () => (
    <iframe
      title="Coverage verdict at 390 px wide"
      src="/iframe.html?id=components-coverageverdict--no-go-two-areas-unchecked&viewMode=story"
      width={390}
      height={844}
      style={{ border: 0 }}
    />
  ),
};

export const RunningMobile390: Story = {
  render: () => (
    <iframe
      title="Running coverage verdict at 390 px wide"
      src="/iframe.html?id=components-coverageverdict--running&viewMode=story"
      width={390}
      height={844}
      style={{ border: 0 }}
    />
  ),
};
