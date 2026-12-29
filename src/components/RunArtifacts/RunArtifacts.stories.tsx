import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { demoRows, playClip } from "../../stories/run-artifacts/demoRows";
import { RunArtifacts } from "./RunArtifacts";
import { artifactRows } from "./artifact-rows";

const meta = {
  title: "Components/RunArtifacts",
  component: RunArtifacts,
  parameters: { colorScheme: "light" },
  args: { rows: demoRows },
} satisfies Meta<typeof RunArtifacts>;

export default meta;
type Story = StoryObj<typeof meta>;

// The clip plays, so the capture shows the player with a frame of a running video.
export const AllKinds: Story = { play: playClip };

export const Dark: Story = {
  ...AllKinds,
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  ...AllKinds,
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

// A phone-width column of 390px: the list must wrap without clipping.
export const Phone: Story = {
  ...AllKinds,
  decorators: [
    (Story) => (
      <div style={{ width: 390 }}>
        <Story />
      </div>
    ),
  ],
};

// A file that does not load and a list that failed: the cause line and trace code show.
export const Failed: Story = {
  args: {
    rows: artifactRows([
      {
        runId: "r1",
        manifest: [
          {
            artifact_id: "Broken",
            cited_by: [],
            content_type: "image/png",
            kind: "screenshot",
            label: "Broken",
            object_key: null,
            purpose: "review",
            reason: null,
            requirement: "optional",
            retention_status: "retained",
            status: "ready",
            url: "data:image/png,x",
          },
        ],
      },
    ]),
    failed: {
      reason: "offline",
      traceCode: "TRACE1622",
      traceId: null,
      spanId: null,
    },
  },
};
