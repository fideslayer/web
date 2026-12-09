import type { Meta, StoryObj } from "@storybook/react-vite";
import { SectionHeader } from "./SectionHeader";

const meta = {
  title: "Components/SectionHeader",
  component: SectionHeader,
  parameters: { colorScheme: "light" },
  // A section header is one thin rule and a short label, so it stays under the ink threshold.
  tags: ["screenshot-allow-blank"],
  args: { label: "Session" },
} satisfies Meta<typeof SectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
