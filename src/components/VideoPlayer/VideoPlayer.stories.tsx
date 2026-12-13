import type { Meta, StoryObj } from "@storybook/react-vite";
import { VideoPlayer } from "./VideoPlayer";

const meta = {
  title: "Components/VideoPlayer",
  component: VideoPlayer,
  parameters: { colorScheme: "light" },
  args: {
    src: "/missing-bug-clip.mp4",
    title: "Bug found: intro banner still visible",
    chapters: ["Expected", "What happened", "Where in code"],
  },
  decorators: [
    (Story) => (
      <div style={{ width: "40.75rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VideoPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Poster: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    title: "נמצא באג: באנר הפתיחה עדיין מוצג",
    chapters: ["צפוי", "מה קרה", "איפה בקוד"],
  },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
