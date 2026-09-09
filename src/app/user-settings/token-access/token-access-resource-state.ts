type TokenAccessProfileQueryState = {
  isError: boolean;
  isPending: boolean;
};

export type TokenAccessResourceState = "loading" | "unavailable" | "ready";

export function tokenAccessResourceState({
  isError,
  isPending,
}: TokenAccessProfileQueryState): TokenAccessResourceState {
  if (isError) return "unavailable";
  if (isPending) return "loading";
  return "ready";
}
