import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthErrorScreen } from "../../auth/AuthRouteScreens";

const meta = {
  title: "Auth/AuthErrorScreen",
  component: AuthErrorScreen,
  parameters: { colorScheme: "light", layout: "fullscreen" },
  args: {
    code: "access_denied",
    detail: "The login was cancelled at the identity provider.",
    onSignOut: () => undefined,
  },
} satisfies Meta<typeof AuthErrorScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

// Captures run at 1000 px, so each size loads the story in an iframe with its own viewport.
export const Desktop1440Light: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <iframe
      title="Authentication failed at 1440 by 900 px"
      src="/iframe.html?id=auth-autherrorscreen--light&viewMode=story"
      width={1440}
      height={900}
      style={{ border: 0 }}
    />
  ),
};

export const Desktop1440Dark: Story = {
  parameters: { colorScheme: "dark", layout: "fullscreen" },
  render: () => (
    <iframe
      title="Authentication failed at 1440 by 900 px, dark"
      src="/iframe.html?id=auth-autherrorscreen--dark&viewMode=story"
      width={1440}
      height={900}
      style={{ border: 0 }}
    />
  ),
};

export const Mobile375Light: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <iframe
      title="Authentication failed at 375 by 812 px"
      src="/iframe.html?id=auth-autherrorscreen--light&viewMode=story"
      width={375}
      height={812}
      style={{ border: 0 }}
    />
  ),
};

export const Mobile375Dark: Story = {
  parameters: { colorScheme: "dark", layout: "padded" },
  render: () => (
    <iframe
      title="Authentication failed at 375 by 812 px, dark"
      src="/iframe.html?id=auth-autherrorscreen--dark&viewMode=story"
      width={375}
      height={812}
      style={{ border: 0 }}
    />
  ),
};
