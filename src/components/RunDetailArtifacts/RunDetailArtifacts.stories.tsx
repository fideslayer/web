// screenshot-policy: nonvisual-query-rewire
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { Evidence } from "../../api";
import { artifactManifest } from "../../stories/artifactManifestData";
import { artifacts } from "../../stories/sampleData";
import { RunArtifacts } from "./RunDetailArtifacts";

const meta = {
  title: "Components/RunArtifacts",
  component: RunArtifacts,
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
  args: {
    artifactStatus: "ready",
    artifacts: pathlessArtifacts,
    manifest: [],
    missingPlaywrightTraceReason: null,
  },
};

export const Hebrew: Story = {
  ...TraceScreenshotsAndFiles,
  name: "Hebrew",
  parameters: { locale: "he" },
};
