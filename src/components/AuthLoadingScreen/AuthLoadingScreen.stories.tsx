import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthLoadingScreen } from "../../auth/route-guards/AuthRouteScreens";

const meta = {
  title: "Auth/AuthLoadingScreen",
  component: AuthLoadingScreen,
  parameters: { colorScheme: "light", layout: "fullscreen" },
} satisfies Meta<typeof AuthLoadingScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
