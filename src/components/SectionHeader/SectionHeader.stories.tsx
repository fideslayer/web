import type { Meta, StoryObj } from "@storybook/react-vite";
import { SectionHeader } from "./SectionHeader";

const meta = {
  title: "Components/SectionHeader",
  component: SectionHeader,
  parameters: { colorScheme: "light" },
  args: { label: "Session" },
} satisfies Meta<typeof SectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {
  tags: ["screenshot-allow-blank"],
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
