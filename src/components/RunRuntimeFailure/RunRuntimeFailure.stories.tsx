import type { Meta, StoryObj } from "@storybook/react-vite";
import { runtimeFailure } from "../../stories/sampleData";
import { RunRuntimeFailure } from "./RunRuntimeFailure";

const meta = {
  title: "Components/RunRuntimeFailure",
  component: RunRuntimeFailure,
} satisfies Meta<typeof RunRuntimeFailure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Failure: Story = {
  args: {
    failure: runtimeFailure,
  },
};

export const HiddenWhenNoFailure: Story = {
  args: {
    failure: null,
  },
};
