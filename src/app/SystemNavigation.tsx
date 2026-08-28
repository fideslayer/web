import { Link } from "react-router-dom";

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
      <Link className="settings-link" to={overviewPath}>
        {overviewLabel}
      </Link>
      <Link className="settings-link" to={settingsPath}>
        {settingsLabel}
      </Link>
      <Link className="settings-link" to={environmentsPath}>
        {environmentsLabel}
      </Link>
      <Link className="settings-link" to={flowsPath}>
        {systemFlowsLabel}
      </Link>
      <Link className="settings-link" to={reportsPath}>
        {reportsLabel}
      </Link>
      <Link className="settings-link" to={runsPath}>
        {systemRunsLabel}
      </Link>
      <Link className="settings-link" to={historyPath}>
        {historyLabel}
      </Link>
    </div>
  );
}
