import Link from "next/link";
import { usePathname } from "next/navigation";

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
  return (
    <nav aria-label={navigationLabel} className="primary-nav">
      <Link
        className={`primary-nav-tab${pathname === overviewPath ? " active" : ""}`}
        aria-current={pathname === overviewPath ? "page" : undefined}
        href={overviewPath}
      >
        {overviewLabel}
      </Link>
      <Link
        className={`primary-nav-tab${pathname === settingsPath ? " active" : ""}`}
        aria-current={pathname === settingsPath ? "page" : undefined}
        href={settingsPath}
      >
        {settingsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${pathname === environmentsPath ? " active" : ""}`}
        aria-current={pathname === environmentsPath ? "page" : undefined}
        href={environmentsPath}
      >
        {environmentsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${pathname === flowsPath ? " active" : ""}`}
        aria-current={pathname === flowsPath ? "page" : undefined}
        href={flowsPath}
      >
        {systemFlowsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${pathname === reportsPath ? " active" : ""}`}
        aria-current={pathname === reportsPath ? "page" : undefined}
        href={reportsPath}
      >
        {reportsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${pathname === runsPath ? " active" : ""}`}
        aria-current={pathname === runsPath ? "page" : undefined}
        href={runsPath}
      >
        {systemRunsLabel}
      </Link>
      <Link
        className={`primary-nav-tab${pathname === historyPath ? " active" : ""}`}
        aria-current={pathname === historyPath ? "page" : undefined}
        href={historyPath}
      >
        {historyLabel}
      </Link>
    </nav>
  );
}
