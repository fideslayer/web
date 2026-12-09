import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rule } from "./Rule";

const meta = {
  title: "Components/Rule",
  component: Rule,
  parameters: { colorScheme: "light" },
} satisfies Meta<typeof Rule>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hairline: Story = {
  args: { variant: "hairline" },
  tags: ["screenshot-allow-blank"],
};

export const Bar: Story = {
  args: { variant: "bar" },
  tags: ["screenshot-allow-blank"],
};

export const DarkBar: Story = {
  args: { variant: "bar" },
  parameters: { colorScheme: "dark" },
  tags: ["screenshot-allow-blank"],
};
