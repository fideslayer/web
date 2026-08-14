import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { WorkspaceMembersSection } from "./WorkspaceMembersSection";

const meta = {
  title: "Components/WorkspaceMembersSection",
  component: WorkspaceMembersSection,
  decorators: [
    (Story) => (
      <WorkspaceContextProvider
        fallbackWorkspaces={[
          {
            archived_at: null,
            created_at: "",
            created_by: "storybook",
            id: "development",
            name: "Development",
            updated_at: "",
          },
        ]}
      >
        <Story />
      </WorkspaceContextProvider>
    ),
  ],
} satisfies Meta<typeof WorkspaceMembersSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WorkspaceMembers: Story = {
  render: () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify([
          {
            id: "invitation-demo",
            workspace_id: "development",
            email: "teammate@example.com",
            role: "member",
            status: "pending",
            created_by: "auth0|owner",
            expires_at: "2026-01-08T10:00:00Z",
            created_at: "2026-01-01T10:00:00Z",
            updated_at: "2026-01-01T10:00:00Z",
          },
        ]),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    return <WorkspaceMembersSection />;
  },
};
