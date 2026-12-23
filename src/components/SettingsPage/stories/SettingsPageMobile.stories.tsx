import type { Meta, StoryObj } from "@storybook/react-vite";
import { SettingsPage } from "../SettingsPage";

const meta = {
  title: "Components/SettingsPage/Mobile",
  component: SettingsPage,
} satisfies Meta<typeof SettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

// Component captures run at 1000 px, so the 390 px layout loads the validation
// story in an iframe: its own viewport is 390 px and the max-width rules apply.
export const MobileEnvironmentSettings: Story = {
  render: () => (
    <iframe
      title="Environment settings at 390 px"
      src="/iframe.html?id=components-settingspage--environment-validation-error&viewMode=story"
      width={390}
      height={700}
      style={{ border: 0, marginInlineStart: -16 }}
    />
  ),
};
