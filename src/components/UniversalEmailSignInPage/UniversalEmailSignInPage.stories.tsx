import type { Meta, StoryObj } from "@storybook/react-vite";
import { UniversalEmailSignIn } from "../../auth/UniversalEmailSignIn";

const meta = {
  title: "Auth/Universal Email Sign In",
  component: UniversalEmailSignIn,
} satisfies Meta<typeof UniversalEmailSignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmailSignIn: Story = {
  args: { loginWithRedirect: () => Promise.resolve() },
};
