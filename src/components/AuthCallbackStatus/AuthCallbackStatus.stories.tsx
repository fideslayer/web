import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthCallbackStatus } from "../../auth/callback/AuthCallbackStatus";

const meta = {
  title: "Auth/Callback Status",
  component: AuthCallbackStatus,
} satisfies Meta<typeof AuthCallbackStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FinishingSignIn: Story = {};
