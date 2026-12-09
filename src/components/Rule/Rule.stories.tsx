import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rule } from "./Rule";

const meta = {
  title: "Components/Rule",
  component: Rule,
  parameters: { colorScheme: "light" },
  // A rule is one thin line, so it stays under the ink threshold.
  tags: ["screenshot-allow-blank"],
} satisfies Meta<typeof Rule>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hairline: Story = {
  args: { variant: "hairline" },
};

export const Bar: Story = {
  args: { variant: "bar" },
};

export const DarkBar: Story = {
  args: { variant: "bar" },
  parameters: { colorScheme: "dark" },
};
