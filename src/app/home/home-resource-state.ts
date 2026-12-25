import { ApiError } from "../../api-client/apiClient";

export type HomeQueryState = {
  error: unknown;
  isError: boolean;
  isFetching: boolean;
  isPending: boolean;
  isSuccess: boolean;
  refetch: () => Promise<unknown>;
};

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

// The registry answered 401: the sign-in has expired, so the copy asks to sign in again.
export function isUnauthorizedError(error: unknown) {
  return error instanceof ApiError && error.status === 401;
}

// Counts from a section that has not loaded are unknown, never zero.
export function unknownHomeSections<Name extends string>(
  sections: Array<[Name, HomeQueryState]>,
): ReadonlySet<Name> {
  return new Set(
    sections.filter(([, query]) => !query.isSuccess).map(([name]) => name),
  );
}
