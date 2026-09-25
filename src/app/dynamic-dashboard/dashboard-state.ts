import { z } from "zod";
import { pluginHomes } from "spatial-plugin-grid";

const timeZoneSchema = z
  .string()
  .min(1)
  .max(100)
  .refine((timeZone) => {
    if (/^[+-]/u.test(timeZone)) return false;
    try {
      new Intl.DateTimeFormat("en", { timeZone });
      return true;
    } catch {
      return false;
    }
  });
const blockBase = {
  id: z
    .string()
    .min(1)
    .max(100)
    .refine(
      (id) =>
        id.trim() === id &&
        id.length > 0 &&
        !Object.hasOwn(Object.prototype, id),
    ),
  home: z.enum(pluginHomes),
};
const clockBlockSchema = z
  .object({
    ...blockBase,
    type: z.literal("clock"),
    timeZone: timeZoneSchema.optional(),
  })
  .strict();
const workspaceSystemsBlockSchema = z
  .object({ ...blockBase, type: z.literal("workspace-systems") })
  .strict();
const agentTextSchema = (max: number) =>
  z
    .string()
    .min(1)
    .max(max)
    .refine((text) => text.trim() === text);
const fourActionSchema = z.object({ label: agentTextSchema(40) }).strict();
const fourActionsBlockSchema = z
  .object({
    ...blockBase,
    type: z.literal("four-actions"),
    title: agentTextSchema(60),
    actions: z
      .tuple([
        fourActionSchema,
        fourActionSchema,
        fourActionSchema,
        fourActionSchema,
      ])
      .refine(
        (actions) =>
          new Set(actions.map(({ label }) => label)).size === actions.length,
      ),
  })
  .strict();
const blockSchema = z.discriminatedUnion("type", [
  clockBlockSchema,
  workspaceSystemsBlockSchema,
  fourActionsBlockSchema,
]);
const dashboardSchema = z
  .object({
    version: z.literal(1),
    blocks: z.array(blockSchema).max(pluginHomes.length),
  })
  .strict()
  .refine(
    ({ blocks }) =>
      new Set(blocks.map(({ id }) => id)).size === blocks.length &&
      new Set(blocks.map(({ home }) => home)).size === blocks.length,
  );
export type DashboardBlock = z.infer<typeof blockSchema>;
export type ClockDashboardBlock = z.infer<typeof clockBlockSchema>;
export type WorkspaceSystemsDashboardBlock = z.infer<
  typeof workspaceSystemsBlockSchema
>;
export type FourActionsDashboardBlock = z.infer<typeof fourActionsBlockSchema>;
// Never replace agent.state: writeApproval and other checkpoint siblings are
// owned by their respective runtime integrations.
const stateFieldSchema = z.object({}).passthrough().catch({});
function readField(state: unknown, field: string): unknown {
  return stateFieldSchema.parse(state)[field];
}
export function readDashboard(state: unknown): DashboardBlock[] {
  const parsed = dashboardSchema.safeParse(readField(state, "dashboard"));
  return parsed.success ? parsed.data.blocks : [];
}
