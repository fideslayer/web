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
  // screenshot-policy: nonvisual-navigation-rewire
  args: {
    cards: [],
    onSelectSystem: () => {},
  },
  render: () => (
    // screenshot-policy: story-provider-only
    <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
      <div style={{ padding: "1rem" }}>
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
                name: "Marketing workspace",
                environmentCount: 1,
                flowCount: 0,
              },
              {
                id: "New portal",
                name: "New portal",
                environmentCount: 0,
                flowCount: 0,
              },
            ]}
            onSelectSystem={() => {}}
          />
        </MemoryRouter>
      </div>
    </WorkspaceContextProvider>
  ),
};
