import type { Meta, StoryObj } from "@storybook/react-vite";
import { Masthead } from "./Masthead";

const meta = {
  title: "Components/Masthead",
  component: Masthead,
  parameters: { colorScheme: "light" },
  args: { brand: "FidesLayer", label: "Sign in" },
} satisfies Meta<typeof Masthead>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {
  tags: ["screenshot-allow-blank"],
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
