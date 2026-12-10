import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthErrorScreen } from "../../auth/AuthRouteScreens";

const meta = {
  title: "Auth/AuthErrorScreen",
  component: AuthErrorScreen,
  args: { detail: "", onSignOut: () => undefined },
  parameters: { colorScheme: "light", layout: "fullscreen" },
} satisfies Meta<typeof AuthErrorScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
