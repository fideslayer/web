import { NavLink } from "react-router-dom";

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
  return (
    <nav aria-label={navigationLabel} className="primary-nav">
      <NavLink className="primary-nav-tab" end to={overviewPath}>
        {overviewLabel}
      </NavLink>
      <NavLink className="primary-nav-tab" end to={settingsPath}>
        {settingsLabel}
      </NavLink>
      <NavLink className="primary-nav-tab" end to={environmentsPath}>
        {environmentsLabel}
      </NavLink>
      <NavLink className="primary-nav-tab" end to={flowsPath}>
        {systemFlowsLabel}
      </NavLink>
      <NavLink className="primary-nav-tab" end to={reportsPath}>
        {reportsLabel}
      </NavLink>
      <NavLink className="primary-nav-tab" end to={runsPath}>
        {systemRunsLabel}
      </NavLink>
      <NavLink className="primary-nav-tab" end to={historyPath}>
        {historyLabel}
      </NavLink>
    </nav>
  );
}
