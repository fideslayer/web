import type { Meta, StoryObj } from "@storybook/react-vite";
import { MissingAuth0ConfigScreen } from "../../auth/fallback-screens/MissingAuth0ConfigScreen";

const meta = {
  title: "Auth/MissingAuth0ConfigScreen",
  component: MissingAuth0ConfigScreen,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  args: {
    missing: [
      "VITE_AUTH0_DOMAIN",
      "VITE_AUTH0_CLIENT_ID",
      "VITE_AUTH0_AUDIENCE",
    ],
  },
} satisfies Meta<typeof MissingAuth0ConfigScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
