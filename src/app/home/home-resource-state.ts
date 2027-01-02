import { ApiError } from "../../api-client/apiClient";

export type HomeResourceState = "error" | "loading" | "ready";

// "access" when a failed summary call was rejected with 401; otherwise "load".
export type HomeResourceFailure = "access" | "load";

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

export function homeResourceFailure(errors: unknown[]): HomeResourceFailure {
  const rejected = errors.some(
    (error) => error instanceof ApiError && error.status === 401,
  );
  return rejected ? "access" : "load";
}
