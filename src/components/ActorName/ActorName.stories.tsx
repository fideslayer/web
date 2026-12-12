import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { ActorName } from "./ActorName";

const meta = {
  title: "Components/ActorName",
  component: ActorName,
  decorators: [
    (Story) => (
      <I18nProvider>
        <Story />
      </I18nProvider>
    ),
  ],
  args: { name: "Dana K.", via: "person" },
} satisfies Meta<typeof ActorName>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Person: Story = {};

export const ViaAgent: Story = {
  args: { via: "agent" },
};

export const Unknown: Story = {
  args: { name: null, via: null },
};

export const Hebrew: Story = {
  args: { via: "agent" },
  parameters: { locale: "he" },
};
