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
    .refine((text) => text.trim() === text && text.length > 0);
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
export const dashboardPresentationSchema = z
  .object({
    version: z.literal(1),
    id: z.string().min(1).max(100),
    type: z.literal("systems-picker"),
    workspaceId: z.string().min(1).max(200),
  })
  .strict()
  .nullable();
export type DashboardBlock = z.infer<typeof blockSchema>;
export type ClockDashboardBlock = z.infer<typeof clockBlockSchema>;
export type WorkspaceSystemsDashboardBlock = z.infer<
  typeof workspaceSystemsBlockSchema
>;
export type FourActionsDashboardBlock = z.infer<typeof fourActionsBlockSchema>;
export type DashboardPresentation = z.infer<typeof dashboardPresentationSchema>;
// Never replace agent.state: writeApproval and other checkpoint siblings are
// owned by their respective runtime integrations.
const stateFieldSchema = z.object({}).passthrough().catch({});
function readField(state: unknown, field: string): unknown {
  return stateFieldSchema.parse(state)[field];
}
// Parses dashboard and dashboardPresentation independently: a malformed
// presentation must never blank out an otherwise-valid dashboard, and vice
// versa - they are unmounted/mounted by unrelated host surfaces.
export function readDashboard(state: unknown): DashboardBlock[] {
  const parsed = dashboardSchema.safeParse(readField(state, "dashboard"));
  return parsed.success ? parsed.data.blocks : [];
}
// Absent and null both mean "no active presentation" - runtime omits the
// field when idle, and explicitly nulls it on dismiss.
export function readDashboardPresentation(
  state: unknown,
): DashboardPresentation {
  const raw = readField(state, "dashboardPresentation");
  if (raw === undefined) return null;
  const parsed = dashboardPresentationSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
