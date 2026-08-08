import { Anchor, Breadcrumbs } from "@mantine/core";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "../i18n";
import { createNavbarBreadcrumbs } from "./breadcrumbs";
import { APP_PATHS } from "./paths";

interface NavbarBreadcrumbsProps {
  activeSystemId: string | null;
}

export function NavbarBreadcrumbs({ activeSystemId }: NavbarBreadcrumbsProps) {
  const location = useLocation();
  const { t } = useTranslation();
  const navbarBreadcrumbs = createNavbarBreadcrumbs({
    activeSystemId,
    labels: {
      environments: t("ui.env.environments"),
      flows: t("app.layout.systemFlows"),
      runs: t("app.layout.systemRuns"),
      schedules: t("app.layout.systemScheduling"),
      selectSystem: t("app.layout.selectSystem"),
      workspace: t("app.layout.workspace"),
    },
    pathname: location.pathname,
    paths: APP_PATHS,
  });

  return (
    <Breadcrumbs
      aria-label={t("app.layout.workspace")}
      className="navbar-breadcrumbs"
      separator="›"
    >
      {navbarBreadcrumbs.map((breadcrumb) =>
        breadcrumb.to ? (
          <Anchor component={Link} key={breadcrumb.label} to={breadcrumb.to}>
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
