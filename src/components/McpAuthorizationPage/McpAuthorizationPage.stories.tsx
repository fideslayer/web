import type { Meta, StoryObj } from "@storybook/react-vite";
import { McpAuthorizationPage } from "./McpAuthorizationPage";

const request = {
  approval: "approval-token",
  redirectUri: "http://localhost:51234/callback",
  clientName: null,
};

const meta = {
  title: "Auth/McpAuthorizationPage",
  component: McpAuthorizationPage,
  args: {
    request,
    workspaces: "ready",
    userId: "user-dana",
    onRetry: () => undefined,
  },
} satisfies Meta<typeof McpAuthorizationPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Light: Story = { parameters: { colorScheme: "light" } };
