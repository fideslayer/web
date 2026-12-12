/** Maps only known Flow validation failures to localized recovery text. */
export function flowInstructionErrorKey(
  error: unknown,
): "ui.flow.budgetError" | "ui.flow.budgetUnavailable" | null {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("flow_instructions_budget:"))
    return "ui.flow.budgetError";
  if (
    message.includes("Flow preview fonts") ||
    message.includes("Flow layout validation")
  )
    return "ui.flow.budgetUnavailable";
  return null;
}

/** Preserves unknown service errors while localizing known budget recovery. */
export function flowInstructionErrorMessage(
  error: unknown,
  translate: (
    key: NonNullable<ReturnType<typeof flowInstructionErrorKey>>,
  ) => string,
): string {
  const key = flowInstructionErrorKey(error);
  if (key) return translate(key);
  return error instanceof Error ? error.message : String(error);
}
