import { Link } from "react-router-dom";

type SystemNavigationProps = {
  environmentsLabel: string;
  environmentsPath: string;
  flowsPath: string;
  overviewLabel: string;
  overviewPath: string;
  reportsLabel: string;
  reportsPath: string;
  runsPath: string;
  systemFlowsLabel: string;
  systemRunsLabel: string;
};

export function SystemNavigation({
  environmentsLabel,
  environmentsPath,
  flowsPath,
  overviewLabel,
  overviewPath,
  reportsLabel,
  reportsPath,
  runsPath,
  systemFlowsLabel,
  systemRunsLabel,
}: SystemNavigationProps) {
  return (
    <div className="primary-nav">
      <Link className="settings-link" to={overviewPath}>
        {overviewLabel}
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
    </div>
  );
}
