export type RunDetailResourceState = "error" | "loading" | "missing" | "ready";

type RunDetailResourceStateParameters = {
  hasEvidence: boolean;
  isError: boolean;
  isPending: boolean;
};

export function runDetailResourceState({
  hasEvidence,
  isError,
  isPending,
}: RunDetailResourceStateParameters): RunDetailResourceState {
  if (isPending) return "loading";
  if (isError) return "error";
  return hasEvidence ? "ready" : "missing";
}
