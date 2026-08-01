export const APP_PATHS = {
  home: "/",
  newFlow: "/flows/new",
  schedules: "/schedules",
  settings: "/settings",
  userSettings: "/user-settings",
  environments: "/environments",
  releaseReview: "/release-review",
  run: (runId: string) => `/runs/${encodeURIComponent(runId)}`,
} as const;
