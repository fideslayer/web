import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActionButton } from "./ActionButton";

const meta = {
  title: "Components/ActionButton",
  component: ActionButton,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: { children: "Sign out" },
} satisfies Meta<typeof ActionButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
