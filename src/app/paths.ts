export const APP_PATHS = {
  home: "/",
  newFlow: "/flows/new",
  schedules: "/schedules",
  settings: "/settings",
  userSettings: "/user-settings",
  environments: "/environments",
  run: (runId: string) => `/runs/${encodeURIComponent(runId)}`,
} as const;
