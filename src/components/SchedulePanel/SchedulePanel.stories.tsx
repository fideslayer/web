import type { Meta, StoryObj } from "@storybook/react-vite";
import { flows } from "../../stories/sampleData";
import { SchedulePanel } from "./SchedulePanel";

const meta = {
  title: "Components/SchedulePanel",
  component: SchedulePanel,
} satisfies Meta<typeof SchedulePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ManagementPage: Story = {
  args: {
    flows,
    systemId: "Marketing website",
    schedules: [
      {
        id: "schedule-weekday-checkout",
        system_id: "Marketing website",
        flow_id: "flow-checkout",
        flow_version: null,
        environment_key: "staging",
        enabled: true,
        cadence: "weekday_daily",
        local_time: "09:00",
        timezone: "Asia/Jerusalem",
        next_run_at: "2026-08-03T06:00:00Z",
        last_scheduled_run_id: "run-done",
        last_scheduled_run_status: { run: "done" },
        paused_reason: null,
        last_occurrence: {
          schedule_id: "schedule-weekday-checkout",
          scheduled_for: "2026-07-31T06:00:00Z",
          status: { run: "done" },
          active_run_id: null,
          attempt_count: 1,
          next_run_at: "2026-08-03T06:00:00Z",
          processed_at: "2026-07-31T06:04:00Z",
        },
        created_at: "2026-07-30T12:00:00Z",
        updated_at: "2026-07-31T06:04:00Z",
      },
    ],
    onChanged: () => undefined,
  },
};

export const Paused: Story = {
  args: {
    ...ManagementPage.args,
    schedules: ManagementPage.args.schedules?.map((schedule) => ({
      ...schedule,
      enabled: false,
      paused_reason: "Paused from client",
    })),
  },
};

export const Empty: Story = {
  args: {
    flows,
    systemId: "Marketing website",
    schedules: [],
    onChanged: () => undefined,
  },
};
