import type { Meta, StoryObj } from "@storybook/react-vite";
import { SessionExpiredScreen } from "./SessionExpiredScreen";

const meta = {
  title: "Auth/Session Expired",
  component: SessionExpiredScreen,
} satisfies Meta<typeof SessionExpiredScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { onSignIn: () => undefined },
};
