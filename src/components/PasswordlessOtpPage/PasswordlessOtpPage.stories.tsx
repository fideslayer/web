import type { Meta, StoryObj } from "@storybook/react-vite";
import { PasswordlessSignIn } from "../../auth/PasswordlessSignIn";

const meta = {
  title: "Auth/Passwordless OTP",
  component: PasswordlessSignIn,
} satisfies Meta<typeof PasswordlessSignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const VerificationCode: Story = {
  args: { onAuthenticated: () => undefined },
  render: (args) => {
    globalThis.history.replaceState({}, "", "/auth/verify");
    globalThis.sessionStorage.setItem(
      "fideslayer.passwordless.pending",
      JSON.stringify({ email: "qa@example.com", codeSent: true }),
    );
    return <PasswordlessSignIn {...args} />;
  },
};
