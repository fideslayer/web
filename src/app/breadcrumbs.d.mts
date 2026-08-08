export interface NavbarBreadcrumb {
  current?: true;
  label: string;
  to?: string;
}

export interface BreadcrumbLabels {
  environments: string;
  flows: string;
  runs: string;
  schedules: string;
  selectSystem: string;
  workspace: string;
}

export interface BreadcrumbPaths {
  home: string;
  system(systemId: string): string;
}

export function createNavbarBreadcrumbs(input: {
  activeSystemId?: string | null;
  labels: BreadcrumbLabels;
  pathname: string;
  paths: BreadcrumbPaths;
}): NavbarBreadcrumb[];
