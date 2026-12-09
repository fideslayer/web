import type { Meta, StoryObj } from "@storybook/react-vite";
import { Masthead } from "./Masthead";

const meta = {
  title: "Components/Masthead",
  component: Masthead,
  parameters: { colorScheme: "light" },
  args: { brand: "FidesLayer", label: "Sign in" },
  // A masthead is one thin row of small type, so it stays under the ink threshold.
  tags: ["screenshot-allow-blank"],
} satisfies Meta<typeof Masthead>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
