import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import type { ArtifactReference } from "../../../../../../../../apiTypes";
import { CLIP } from "../../../../../../../../stories/run-artifacts/mediaFixtures";
import { playClip } from "../../../../../../../../stories/run-artifacts/demoRows";
import { EvidenceDialog } from "./EvidenceDialog";

const SHOT =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='440' height='250'%3E%3Crect width='440' height='250' fill='%23eee'/%3E%3C/svg%3E";

const manifest = [
  {
    artifact_id: "shot_1",
    cited_by: ["login"],
    content_type: "image/svg+xml",
    kind: "screenshot",
    label: "Screenshot at 0:33",
    object_key: null,
    purpose: "review",
    reason: null,
    requirement: "optional",
    retention_status: "retained",
    status: "ready",
    url: SHOT,
  },
] satisfies ArtifactReference[];

const meta = {
  title: "Components/EvidenceDialog",
  component: EvidenceDialog,
  // Wide screens get the dialog (Figma R4, R4b); narrow ones get the bottom sheet (M4).
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    opened: true,
    onClose: () => undefined,
    failed: false,
    flowName: "Systems list intro",
    systemId: "payments",
    runId: "run_1",
    manifest,
    logs: [
      "00:31  open Systems list",
      "00:33  assert #intro-banner is hidden ... ok",
      "00:34  dismiss banner not needed",
    ],
    span: {
      text: "The intro banner is hidden for returning users",
      flow_id: "login",
      evidence: [
        { kind: "step", step_key: "03" },
        { kind: "artifact", artifact_id: "shot_1" },
        { kind: "video", artifact_id: "vid_1", start_ms: 30000, end_ms: 38000 },
        { kind: "log", artifact_id: "log_1", start_line: 1, end_line: 3 },
      ],
    },
  },
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
} satisfies Meta<typeof EvidenceDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Go: Story = {};

export const NoGo: Story = {
  args: {
    failed: true,
    span: {
      text: "The intro banner is still visible for a returning user",
      flow_id: "login",
      evidence: meta.args.span.evidence,
    },
  },
};

export const NoGoDark: Story = {
  ...NoGo,
  parameters: { colorScheme: "dark" },
};

export const VideoClip: Story = {
  args: {
    manifest: [
      {
        ...manifest[0],
        artifact_id: "vid_1",
        content_type: "video/webm",
        kind: "video",
        label: "Checkout recording",
        url: CLIP,
      },
    ],
  },
  play: playClip,
};
