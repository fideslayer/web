export const APP_PATHS = {
  home: "/",
  newFlow: "/flows/new",
  schedules: "/schedules",
  settings: "/settings",
  environments: "/environments",
  run: (runId: string) => `/runs/${encodeURIComponent(runId)}`,
} as const;
