import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { CreateMenu } from "./CreateMenu";

const meta = {
  title: "Components/CreateMenu",
  component: CreateMenu,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ display: "flex", justifyContent: "flex-end", minHeight: 220 }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof CreateMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  args: {
    defaultOpened: true,
    newFlowPath: "/flows/new",
    onCreateSystem: () => {},
  },
};

export const Collapsed: Story = {
  args: {
    newFlowPath: "/flows/new",
    onCreateSystem: () => {},
  },
};
