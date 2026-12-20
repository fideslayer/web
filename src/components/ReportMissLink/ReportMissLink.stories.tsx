import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { userEvent } from "storybook/test";
import { I18nProvider } from "../../i18n";
import { ReportMissLink } from "./ReportMissLink";

const meta = {
  title: "Components/ReportMissLink",
  component: ReportMissLink,
  parameters: { colorScheme: "light" },
  args: { href: "/systems/s1/misses/new?sha=995876f" },
  // In Storybook next/link is react-router's Link, which needs a router.
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ReportMissLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Tab once, as a keyboard user does, so the focus ring shows.
const focusLink = async () => {
  await userEvent.tab();
};

export const Focused: Story = { play: focusLink };

export const FocusedDark: Story = {
  parameters: { colorScheme: "dark" },
  play: focusLink,
};

export const Hebrew: Story = {
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};
