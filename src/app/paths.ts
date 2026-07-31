export const APP_PATHS = {
  home: "/",
  newFlow: "/flows/new",
  schedules: "/schedules",
  settings: "/settings",
  run: (runId: string) => `/runs/${encodeURIComponent(runId)}`,
} as const;
