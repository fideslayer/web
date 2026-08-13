import type { Meta, StoryObj } from "@storybook/react-vite";
import { notifications, Notifications } from "@mantine/notifications";
import { useEffect } from "react";
import type { ComponentProps } from "react";
import { FlowForm } from "./FlowForm";

const meta = {
  title: "Components/FlowForm",
  component: FlowForm,
} satisfies Meta<typeof FlowForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    onCreated: () => undefined,
    selectedSystemId: "Storefront",
    systemRecords: [
      { id: "Storefront", name: "Storefront" },
      { id: "Help center", name: "Help center" },
    ],
  },
};

export const Created: Story = {
  render: (args) => <CreatedFlowForm {...args} />,
  args: Ready.args,
};

function CreatedFlowForm(props: ComponentProps<typeof FlowForm>) {
  useEffect(() => {
    notifications.show({ color: "teal", message: "Flow created" });
  }, []);

  return (
    <>
      <Notifications />
      <FlowForm {...props} />
    </>
  );
}

export const NoSystems: Story = {
  args: {
    onCreated: () => undefined,
    systemRecords: [],
  },
};
