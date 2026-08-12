import { cast } from "../../type-assertions";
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

const pathlessArtifacts = cast<Evidence["artifacts"]>([
  { kind: "log", name: "agent.log", url: "/artifacts/demo/agent.log" },
  {
    kind: "screenshot",
    name: "checkout.png",
    url: "/artifacts/demo/checkout.png",
  },
]);

export const PathlessRuntimeArtifacts: Story = {
  args: {
    artifactStatus: "ready",
    artifacts: pathlessArtifacts,
    manifest: [],
    missingPlaywrightTraceReason: null,
  },
};
