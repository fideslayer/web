import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConfidenceSpeedometerPage } from "./ConfidenceSpeedometerPage";

const meta = {
  title: "Components/ConfidenceSpeedometer",
  component: ConfidenceSpeedometerPage,
} satisfies Meta<typeof ConfidenceSpeedometerPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadyLane: Story = {};

export const Hebrew: Story = {
  ...ReadyLane,
  parameters: { locale: "he" },
};
