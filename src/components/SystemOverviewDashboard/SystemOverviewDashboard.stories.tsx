import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { SystemOverviewDashboard } from "./SystemOverviewDashboard";

const meta = {
  title: "Components/SystemOverviewDashboard",
  component: SystemOverviewDashboard,
  decorators: [
    (Story) => (
      <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
        <Story />
      </WorkspaceContextProvider>
    ),
  ],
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
    // screenshot-policy: story-provider-only
    <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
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
