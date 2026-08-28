import { NavLink } from "react-router-dom";

type SystemNavigationProps = {
  environmentsLabel: string;
  environmentsPath: string;
  flowsPath: string;
  historyLabel: string;
  historyPath: string;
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
    <div className="primary-nav">
      <NavLink className="settings-link" end to={overviewPath}>
        {overviewLabel}
      </NavLink>
      <NavLink className="settings-link" end to={settingsPath}>
        {settingsLabel}
      </NavLink>
      <NavLink className="settings-link" end to={environmentsPath}>
        {environmentsLabel}
      </NavLink>
      <NavLink className="settings-link" end to={flowsPath}>
        {systemFlowsLabel}
      </NavLink>
      <NavLink className="settings-link" end to={reportsPath}>
        {reportsLabel}
      </NavLink>
      <NavLink className="settings-link" end to={runsPath}>
        {systemRunsLabel}
      </NavLink>
      <NavLink className="settings-link" end to={historyPath}>
        {historyLabel}
      </NavLink>
    </div>
  );
}
