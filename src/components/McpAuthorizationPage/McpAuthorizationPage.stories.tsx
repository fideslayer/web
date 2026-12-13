import type { Meta, StoryObj } from "@storybook/react-vite";
import { McpAuthorizationPage } from "./McpAuthorizationPage";

const request = {
  approval: "approval-token",
  redirectUri: "http://localhost:53682/callback",
  clientName: "Claude Code",
};

const meta = {
  title: "Auth/McpAuthorizationPage",
  component: McpAuthorizationPage,
  args: {
    request,
    workspaces: "ready",
    userId: "user-dana",
    email: "dana@acme.dev",
    onRetry: () => undefined,
    onSignOut: () => undefined,
    workspaceScopes: [
      {
        id: "ws-acme",
        name: "Acme",
        systems: ["Mobile API", "Web app"],
      },
      {
        id: "ws-beta",
        name: "Beta",
        systems: ["Mobile API", "Web app"],
      },
    ],
  },
} satisfies Meta<typeof McpAuthorizationPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Light: Story = { parameters: { colorScheme: "light" } };

export const Dark: Story = { parameters: { colorScheme: "dark" } };
