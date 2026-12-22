import Link from "next/link";
import { usePathname } from "next/navigation";
import { currentSystemNavigationPath } from "../system-routing/system-navigation-state";

type SystemNavigationProps = {
  environmentsLabel: string;
  environmentsPath: string;
  flowsPath: string;
  historyLabel: string;
  historyPath: string;
  navigationLabel: string;
  overviewLabel: string;
  overviewPath: string;
  reportsLabel: string;
  reportsPath: string;
  runsPath: string;
  settingsLabel: string;
  settingsPath: string;
  systemFlowsLabel: string;
  systemRunsLabel: string;
};

export function SystemNavigation({
  environmentsLabel,
  environmentsPath,
  flowsPath,
  historyLabel,
  historyPath,
  navigationLabel,
  overviewLabel,
  overviewPath,
  reportsLabel,
  reportsPath,
  runsPath,
  settingsLabel,
  settingsPath,
  systemFlowsLabel,
  systemRunsLabel,
}: SystemNavigationProps) {
  const pathname = usePathname();
  const flowCreationPath = flowsPath.replace(/\/flows$/, "/flow");
  const currentPath = currentSystemNavigationPath(
    pathname,
    [
      overviewPath,
      settingsPath,
      environmentsPath,
      flowsPath,
      reportsPath,
      runsPath,
      historyPath,
    ],
    new Map([[flowsPath, [flowCreationPath]]]),
  );
  return (
    <nav aria-label={navigationLabel} className="primary-nav">
      <Link
        className={`primary-nav-tab${currentPath === overviewPath ? " active" : ""}`}
        aria-current={currentPath === overviewPath ? "page" : undefined}
        href={overviewPath}
      >
        {overviewLabel}
      </Link>
      <Link
        className={`primary-nav-tab${currentPath === settingsPath ? " active" : ""}`}
        aria-current={currentPath === settingsPath ? "page" : undefined}
        href={settingsPath}
      >
        {settingsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${currentPath === environmentsPath ? " active" : ""}`}
        aria-current={currentPath === environmentsPath ? "page" : undefined}
        href={environmentsPath}
      >
        {environmentsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${currentPath === flowsPath ? " active" : ""}`}
        aria-current={currentPath === flowsPath ? "page" : undefined}
        href={flowsPath}
      >
        {systemFlowsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${currentPath === reportsPath ? " active" : ""}`}
        aria-current={currentPath === reportsPath ? "page" : undefined}
        href={reportsPath}
      >
        {reportsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${currentPath === runsPath ? " active" : ""}`}
        aria-current={currentPath === runsPath ? "page" : undefined}
        href={runsPath}
      >
        {systemRunsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${currentPath === historyPath ? " active" : ""}`}
        aria-current={currentPath === historyPath ? "page" : undefined}
        href={historyPath}
      >
        {historyLabel}
      </Link>
    </nav>
  );
}
