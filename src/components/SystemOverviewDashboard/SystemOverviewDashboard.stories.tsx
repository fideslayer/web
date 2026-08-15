import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { SystemOverviewDashboard } from "./SystemOverviewDashboard";

const meta = {
  title: "Components/SystemOverviewDashboard",
  component: SystemOverviewDashboard,
} satisfies Meta<typeof SystemOverviewDashboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  args: {
    cards: [],
    systemPath: (systemId) => `/systems/${systemId}`,

    onSelectSystem: () => {},
  },
  render: () => (
    // screenshot-policy: nonvisual-query-rewire — provide deterministic workspace state.
    <WorkspaceContextProvider
      fallbackWorkspaces={[
        {
          archived_at: null,
          created_at: "2026-01-01T00:00:00.000Z",
          created_by: "storybook",
          id: "development",
          name: "Development",
          updated_at: "2026-01-01T00:00:00.000Z",
        },
      ]}
    >
      <MemoryRouter>
        <SystemOverviewDashboard
          cards={[
            {
              id: "Checkout",
              name: "Checkout",
              environmentCount: 2,
              flowCount: 3,
            },
            {
              id: "Marketing site",
              name: "Marketing site",
              environmentCount: 1,
              flowCount: 1,
            },
            {
              id: "New portal",
              name: "New portal",
              environmentCount: 0,
              flowCount: 0,
            },
          ]}
          systemPath={(systemId) => `/systems/${systemId}`}
          onSelectSystem={() => {}}
        />
      </MemoryRouter>
    </WorkspaceContextProvider>
  ),
};
