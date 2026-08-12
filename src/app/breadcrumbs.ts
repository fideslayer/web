export interface NavbarBreadcrumb {
  current?: true;
  label: string;
  to?: string;
}

interface BreadcrumbLabels {
  environments: string;
  flows: string;
  runs: string;
  schedules: string;
  selectSystem: string;
  workspace: string;
}

interface BreadcrumbPaths {
  home: string;
  system(systemId: string): string;
}

interface CreateNavbarBreadcrumbsInput {
  activeSystemId?: string | null;
  labels: BreadcrumbLabels;
  pathname: string;
  paths: BreadcrumbPaths;
}

export function createNavbarBreadcrumbs({
  activeSystemId,
  labels,
  pathname,
  paths,
}: CreateNavbarBreadcrumbsInput): NavbarBreadcrumb[] {
  const breadcrumbs: NavbarBreadcrumb[] = [
    { label: labels.workspace, to: paths.home },
  ];

  if (!activeSystemId) {
    return [...breadcrumbs, { current: true, label: labels.selectSystem }];
  }

  const section = sectionForPath(pathname, labels);
  breadcrumbs.push(
    section
      ? { label: activeSystemId, to: paths.system(activeSystemId) }
      : { current: true, label: activeSystemId },
  );

  return section
    ? [...breadcrumbs, { current: true, label: section }]
    : breadcrumbs;
}

function sectionForPath(
  pathname: string,
  labels: BreadcrumbLabels,
): string | null {
  if (pathname.endsWith("/flows")) return labels.flows;
  if (pathname.endsWith("/runs")) return labels.runs;
  if (pathname.endsWith("/schedules")) return labels.schedules;
  if (pathname.endsWith("/environments")) return labels.environments;
  return null;
}
