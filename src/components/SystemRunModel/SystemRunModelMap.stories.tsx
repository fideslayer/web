import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemRunModelMap } from "./SystemRunModelMap";

const meta = {
  title: "Components/SystemRunModel",
  component: SystemRunModelMap,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SystemRunModelMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hebrew: Story = {
  ...Default,
  name: "Hebrew",
  parameters: { locale: "he" },
};
