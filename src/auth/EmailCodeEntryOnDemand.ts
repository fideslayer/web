import { lazy } from "react";

// The entry page and its copy load on first render, outside the main bundle.
export const LazyEmailCodeEntry = lazy(() =>
  import("./EmailCodeEntry").then((module) => ({
    default: module.EmailCodeEntry,
  })),
);
