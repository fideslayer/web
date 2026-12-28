export type ReportEditorResourceState = "loading" | "unavailable" | "ready";

export function reportEditorResourceState(
  hasReport: boolean,
  isError: boolean,
  isPending: boolean,
): ReportEditorResourceState {
  if (isPending) return "loading";
  if (isError || !hasReport) return "unavailable";
  return "ready";
}
