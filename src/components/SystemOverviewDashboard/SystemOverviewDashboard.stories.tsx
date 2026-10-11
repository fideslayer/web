import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { SystemOverviewCard } from "./SystemOverviewCard";
import { SystemOverviewDashboard } from "./SystemOverviewDashboard";

const meta = {
  title: "Components/SystemOverviewDashboard",
  component: SystemOverviewDashboard,
} satisfies Meta<typeof SystemOverviewDashboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstRunReady: Story = {
  args: {
    cards: [],
    onSelectSystem: () => {},
  },
  render: () => (
    <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
      <div style={{ padding: "1rem" }}>
        <MemoryRouter>
          <SystemOverviewCard
            card={{
              id: "Customer portal",
              name: "Customer portal",
              environmentCount: 1,
              flowCount: 2,
              reportCount: 1,
              runCount: 0,
            }}
            manageLabel="Manage / disable"
            onSelectSystem={() => {}}
            setupAction="run"
            setupPath="/systems/Customer%20portal/runs"
            // screenshot-policy: nonvisual-navigation-rewire
            systemPath="/systems/Customer%20portal"
            systemSettingsPath="/systems/Customer%20portal/settings"
          />
        </MemoryRouter>
      </div>
    </WorkspaceContextProvider>
  ),
};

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
                reportCount: 2,
                runCount: 5,
              },
              {
                id: "Customer portal",
                name: "Customer portal",
                environmentCount: 1,
                flowCount: 2,
                reportCount: 0,
                runCount: 0,
              },
              {
                id: "Marketing site",
                name: "Marketing workspace",
                environmentCount: 1,
                flowCount: 0,
                reportCount: 0,
                runCount: 0,
              },
              {
                id: "New portal",
                name: "New portal",
                environmentCount: 0,
                flowCount: 0,
                reportCount: 0,
                runCount: 0,
              },
            ]}
            onSelectSystem={() => {}}
          />
        </MemoryRouter>
      </div>
    </WorkspaceContextProvider>
  ),
};

export const NoMatchingSearch: Story = {
  ...Overview,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search systems" }),
      "missing-system",
    );
  },
};
