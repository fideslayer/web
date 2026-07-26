import type { Meta, StoryObj } from "@storybook/react-vite";
import { artifacts } from "../../stories/mockData";
import { RunArtifacts } from "./RunDetailArtifacts";

const meta = {
  title: "Components/RunArtifacts",
  component: RunArtifacts,
} satisfies Meta<typeof RunArtifacts>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TraceScreenshotsAndFiles: Story = {
  args: {
    artifacts,
    missingPlaywrightTraceReason: null,
  },
};

export const MissingTraceReason: Story = {
  args: {
    artifacts: artifacts.filter((artifact) => artifact.kind !== "playwright-trace"),
    missingPlaywrightTraceReason: "The browser closed before trace.zip was written.",
  },
};
