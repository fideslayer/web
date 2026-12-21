// screenshot-policy: nonvisual-query-rewire
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import type { Evidence } from "../../api";
import { I18nProvider } from "../../i18n";
import { artifactManifest } from "../../stories/run-evidence/artifactManifestData";
import { artifacts } from "../../stories/sampleData";
import { RunArtifacts } from "./RunDetailArtifacts";

const meta = {
  title: "Components/RunArtifacts",
  component: RunArtifacts,
  parameters: { colorScheme: "light" },
} satisfies Meta<typeof RunArtifacts>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TraceScreenshotsAndFiles: Story = {
  args: {
    artifactStatus: "ready",
    artifacts,
    manifest: artifactManifest(artifacts),
    missingPlaywrightTraceReason: null,
  },
};

export const TraceScreenshotsAndFilesDark: Story = {
  args: TraceScreenshotsAndFiles.args,
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const TraceScreenshotsAndFilesHebrew: Story = {
  args: TraceScreenshotsAndFiles.args,
  decorators: [hebrew],
};

export const MissingTraceReason: Story = {
  args: {
    artifactStatus: "warning",
    artifacts: artifacts.filter(
      (artifact) => artifact.kind !== "playwright-trace",
    ),
    manifest: artifactManifest(
      artifacts.filter((artifact) => artifact.kind !== "playwright-trace"),
    ),
    missingPlaywrightTraceReason:
      "The browser closed before trace.zip was written.",
  },
};

const pathlessArtifacts = [
  {
    content_type: "text/plain",
    kind: "log",
    name: "agent.log",
    path: "",
    url: "/artifacts/demo/agent.log",
  },
  {
    content_type: "image/png",
    kind: "screenshot",
    name: "checkout.png",
    path: "",
    url: "/artifacts/demo/checkout.png",
  },
] satisfies Evidence["artifacts"];

export const PathlessRuntimeArtifacts: Story = {
  // A light card on paper has little ink, so it falls under the blank-capture floor; HomeCallout opts out the same way.
  tags: ["screenshot-allow-blank"],
  args: {
    artifactStatus: "ready",
    artifacts: pathlessArtifacts,
    manifest: [],
    missingPlaywrightTraceReason: null,
  },
};
