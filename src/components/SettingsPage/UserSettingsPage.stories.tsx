import { MemoryRouter } from "react-router-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserSettingsPage } from "./UserSettingsPage";

const meta = {
  title: "Components/UserSettingsPage",
  component: UserSettingsPage,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    onThemeChange: () => undefined,
  },
} satisfies Meta<typeof UserSettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Dark: Story = {
  args: {
    theme: "dark",
  },
};

export const Light: Story = {
  args: {
    theme: "light",
  },
};

export const DevModeEnabled: Story = {
  args: {
    initialDevMode: true,
    theme: "dark",
  },
};
