export type HomeResourceState = "error" | "loading" | "ready";

type HomeResourceStateParameters = {
  isError: boolean;
  isPending: boolean;
};

export function homeResourceState({
  isError,
  isPending,
}: HomeResourceStateParameters): HomeResourceState {
  if (isPending) return "loading";
  return isError ? "error" : "ready";
}
