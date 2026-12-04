import { Anchor, Breadcrumbs } from "@mantine/core";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";
import { useTranslation } from "../i18n";
import { createNavbarBreadcrumbs } from "./breadcrumbs";
import { APP_PATHS } from "./paths";

interface NavbarBreadcrumbsProps {
  activeSystemId: string | null;
}

export function NavbarBreadcrumbs({ activeSystemId }: NavbarBreadcrumbsProps) {
  const pathname = usePathname() ?? "/";
  const { workspaceName: routeWorkspaceName } =
    useParams<Record<string, string>>() ?? {};
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const workspaceName =
    routeWorkspaceName ??
    (selectedWorkspace ? workspaceUrlSegment(selectedWorkspace.name) : null);
  const { t } = useTranslation();
  const navbarBreadcrumbs = createNavbarBreadcrumbs({
    activeSystemId,
    labels: {
      environments: t("ui.env.environments"),
      flows: t("app.layout.systemFlows"),
      runs: t("app.layout.systemRuns"),
      selectSystem: t("app.layout.selectSystem"),
      workspace: t("app.layout.workspace"),
    },
    pathname: pathname,
    paths: {
      ...APP_PATHS,
      system: (systemId) =>
        workspaceName
          ? APP_PATHS.workspaceSystem(workspaceName, systemId)
          : APP_PATHS.system(systemId),
    },
  });

  return (
    <Breadcrumbs
      aria-label={t("app.layout.workspace")}
      className="navbar-breadcrumbs"
      separator="›"
    >
      {navbarBreadcrumbs.map((breadcrumb) =>
        breadcrumb.to ? (
          <Anchor component={Link} key={breadcrumb.label} href={breadcrumb.to}>
            {breadcrumb.label}
          </Anchor>
        ) : (
          <span
            aria-current={breadcrumb.current ? "page" : undefined}
            key={breadcrumb.label}
          >
            {breadcrumb.label}
          </span>
        ),
      )}
    </Breadcrumbs>
  );
}
