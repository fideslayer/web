import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthLoadingScreen } from "../../auth/AuthRouteScreens";

const meta = {
  title: "Auth/AuthLoadingScreen",
  component: AuthLoadingScreen,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  // The Swiss page is mostly white space, so it stays under the ink threshold.
  tags: ["screenshot-allow-blank"],
} satisfies Meta<typeof AuthLoadingScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
