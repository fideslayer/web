import { APP_PATHS, type AppPath } from "./paths";

export interface NavigationParameters {
  createSystem: [workspaceName: string];
  home: [];
  systemDashboard: [systemId: string];
  systemEnvironments: [systemId: string];
  systemFlows: [systemId: string];
  systemOverview: [systemId: string];
}

export type NavigationIntent = keyof NavigationParameters;

type NavigationDefinition<Intent extends NavigationIntent> = {
  href: (...arguments_: NavigationParameters[Intent]) => AppPath;
  routeId: string;
};

export const NAVIGATION: {
  [Intent in NavigationIntent]: NavigationDefinition<Intent>;
} = {
  createSystem: {
    href: APP_PATHS.newSystem,
    routeId: "workspace-new-system",
  },
  home: {
    href: () => APP_PATHS.home,
    routeId: "home",
  },
  systemDashboard: {
    href: APP_PATHS.systemRuns,
    routeId: "system-runs",
  },
  systemEnvironments: {
    href: APP_PATHS.systemEnvironments,
    routeId: "system-environments",
  },
  systemFlows: {
    href: APP_PATHS.systemFlows,
    routeId: "system-flows",
  },
  systemOverview: {
    href: APP_PATHS.system,
    routeId: "system-overview",
  },
};

export const navigationContracts = [
  {
    href: NAVIGATION.home.href(),
    intent: "home",
    routeId: NAVIGATION.home.routeId,
  },
  {
    href: NAVIGATION.createSystem.href("workspace"),
    intent: "createSystem",
    routeId: NAVIGATION.createSystem.routeId,
  },
  {
    href: NAVIGATION.systemDashboard.href("system-id"),
    intent: "systemDashboard",
    routeId: NAVIGATION.systemDashboard.routeId,
  },
  {
    href: NAVIGATION.systemEnvironments.href("system-id"),
    intent: "systemEnvironments",
    routeId: NAVIGATION.systemEnvironments.routeId,
  },
  {
    href: NAVIGATION.systemFlows.href("system-id"),
    intent: "systemFlows",
    routeId: NAVIGATION.systemFlows.routeId,
  },
  {
    href: NAVIGATION.systemOverview.href("system-id"),
    intent: "systemOverview",
    routeId: NAVIGATION.systemOverview.routeId,
  },
] as const;
